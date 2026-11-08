import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  cleanCreatorIds,
  cleanList,
  cleanTags,
  cleanVibeIds,
  FEED_CONTENT_TYPES,
  FEED_TOPICS,
  normalizePreferences,
  reelTags,
} from '../../shared/feedPreferences.ts';
import { cleanInterests } from '../../shared/vibeInterests.ts';

// One member's BaddieVibes feed preferences: the topics they want more of, the
// formats they want to see, the creators they want less of, and the vibes they
// marked not interested.
//
// Stored per member and read back by the feed itself, so a preference always
// comes from the signed-in viewer's own record rather than from the request.

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || 'get');

    const loadRecord = async () => {
      const rows = await base44.asServiceRole.entities.VibeFeedPreference.filter(
        { user_id: user.id },
        '-created_date',
        1
      );
      return rows?.[0] || null;
    };

    // Creators are stored as profile ids; their public names are resolved here so
    // the preference screen can list them without exposing anything else.
    const withProfiles = async (record: any) => {
      const preferences = normalizePreferences(record);
      const ids = preferences.hidden_creators;
      const profiles = ids.length
        ? (await base44.asServiceRole.entities.BaddieProfile.filter(
            { id: { $in: ids } },
            '-created_date',
            50
          )) || []
        : [];
      const ownProfile = (await base44.asServiceRole.entities.BaddieProfile.filter(
        { created_by_id: user.id },
        '-created_date',
        1
      ))?.[0] || null;
      return {
        preferences,
        hidden_creator_profiles: profiles.map((profile: any) => ({
          profile_id: profile.id,
          username: profile.username || '',
          display_name: profile.display_name || '',
        })),
        // The member's cold-start interests live on their profile, and are shown
        // beside the other feed controls so they stay editable.
        interests: cleanInterests(ownProfile?.vibe_interests),
        has_saved: !!record,
      };
    };

    if (action === 'get') {
      return Response.json(await withProfiles(await loadRecord()));
    }

    if (action === 'save' || action === 'reset') {
      const record = await loadRecord();
      // Saving the visible controls keeps everything else the member chose —
      // marked-not-interested vibes and muted tags survive a topic change.
      const next =
        action === 'reset'
          ? { topics: [], content_types: [], hidden_creators: [], hidden_vibes: [], muted_tags: [] }
          : {
              topics: cleanList(body?.topics, FEED_TOPICS, 3),
              content_types: cleanList(body?.content_types, FEED_CONTENT_TYPES, 2),
              hidden_creators: cleanCreatorIds(body?.hidden_creators),
              hidden_vibes: cleanVibeIds(record?.hidden_vibes),
              muted_tags: cleanTags(record?.muted_tags),
            };
      const saved = record
        ? await base44.asServiceRole.entities.VibeFeedPreference.update(record.id, next)
        : await base44.asServiceRole.entities.VibeFeedPreference.create({ user_id: user.id, ...next });
      return Response.json(await withProfiles(saved));
    }

    if (action === 'hide_creator' || action === 'unhide_creator') {
      const profileId = String(body?.profile_id || '');
      if (profileId.length < 8 || profileId.length > 64) {
        return Response.json({ error: 'invalid_request' }, { status: 400 });
      }
      const record = await loadRecord();
      const current = cleanCreatorIds(record?.hidden_creators);
      const hidden =
        action === 'hide_creator'
          ? cleanCreatorIds([...current, profileId])
          : current.filter((id) => id !== profileId);
      const saved = record
        ? await base44.asServiceRole.entities.VibeFeedPreference.update(record.id, { hidden_creators: hidden })
        : await base44.asServiceRole.entities.VibeFeedPreference.create({
            user_id: user.id,
            topics: [],
            content_types: [],
            hidden_creators: hidden,
            hidden_vibes: [],
            muted_tags: [],
          });
      return Response.json(await withProfiles(saved));
    }

    if (action === 'not_interested' || action === 'unhide_vibe') {
      const vibeId = String(body?.vibe_id || '');
      if (!/^[0-9a-f]{24}$/i.test(vibeId)) return Response.json({ error: 'invalid_request' }, { status: 400 });

      const record = await loadRecord();
      const hiddenNow = cleanVibeIds(record?.hidden_vibes);
      const mutedNow = cleanTags(record?.muted_tags);

      if (action === 'unhide_vibe') {
        const saved = record
          ? await base44.asServiceRole.entities.VibeFeedPreference.update(record.id, {
              hidden_vibes: hiddenNow.filter((id) => id !== vibeId),
            })
          : await base44.asServiceRole.entities.VibeFeedPreference.create({
              user_id: user.id,
              topics: [],
              content_types: [],
              hidden_creators: [],
              hidden_vibes: [],
              muted_tags: [],
            });
        return Response.json(await withProfiles(saved));
      }

      // The vibe itself is only read, never changed: its tags are learned from
      // its own record so similar vibes rank lower for this member alone.
      const vibe = await base44.asServiceRole.entities.BaddieLink.get(vibeId).catch(() => null);
      if (!vibe) return Response.json({ error: 'not_found' }, { status: 404 });

      const hidden = cleanVibeIds([...hiddenNow, vibeId]);
      const muted = cleanTags([...mutedNow, ...reelTags(vibe)]);
      const saved = record
        ? await base44.asServiceRole.entities.VibeFeedPreference.update(record.id, {
            hidden_vibes: hidden,
            muted_tags: muted,
          })
        : await base44.asServiceRole.entities.VibeFeedPreference.create({
            user_id: user.id,
            topics: [],
            content_types: [],
            hidden_creators: [],
            hidden_vibes: hidden,
            muted_tags: muted,
          });
      return Response.json(await withProfiles(saved));
    }

    return Response.json({ error: 'unknown_action' }, { status: 400 });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}