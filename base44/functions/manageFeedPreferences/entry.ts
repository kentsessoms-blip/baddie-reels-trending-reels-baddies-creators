import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  cleanCreatorIds,
  cleanList,
  FEED_CONTENT_TYPES,
  FEED_TOPICS,
  normalizePreferences,
} from '../../shared/feedPreferences.ts';

// One member's BaddieVibes feed preferences: the topics they want more of, the
// formats they want to see, and the creators they want less of.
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
      return {
        preferences,
        hidden_creator_profiles: profiles.map((profile: any) => ({
          profile_id: profile.id,
          username: profile.username || '',
          display_name: profile.display_name || '',
        })),
        has_saved: !!record,
      };
    };

    if (action === 'get') {
      return Response.json(await withProfiles(await loadRecord()));
    }

    if (action === 'save' || action === 'reset') {
      const record = await loadRecord();
      const next =
        action === 'reset'
          ? { topics: [], content_types: [], hidden_creators: [] }
          : {
              topics: cleanList(body?.topics, FEED_TOPICS, 3),
              content_types: cleanList(body?.content_types, FEED_CONTENT_TYPES, 2),
              hidden_creators: cleanCreatorIds(body?.hidden_creators),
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
          });
      return Response.json(await withProfiles(saved));
    }

    return Response.json({ error: 'unknown_action' }, { status: 400 });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}