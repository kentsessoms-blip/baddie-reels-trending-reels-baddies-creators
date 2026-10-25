import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig } from '../../shared/shortsConfig.ts';
import { entitlementFor } from '../../shared/premiumTrial.ts';
import {
  REEL_CATEGORY,
  REEL_MEDIA_PROCESSING,
  REEL_STATUS_PUBLISHED,
  emptyReelPlayback,
  profileIsFeedEligible,
  reelGates,
  reelIsPlayable,
  reelMediaState,
  reelViewCounts,
  toFeedReel,
} from '../../shared/reels.ts';

// One vibe, resolved for the /vibe/{id} share link.
//
// The same gates as the public feed decide what a visitor may see: only a
// published, playable, publicly shareable vibe from a genuinely public profile
// is served, and a viewer who is not entitled to the vibe's audience gets no
// playback source at all. The creator (and an admin) can always open their own
// link and see its real, current state — including an unpublished one, which
// nobody else is shown.

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const vibeId = String(body?.vibe_id || '').trim();
    if (!vibeId || vibeId.length > 64) return Response.json({ state: 'not_found' });

    let user: any = null;
    try {
      user = await base44.auth.me();
    } catch {
      user = null;
    }

    const { config } = await loadShortsConfig(base44);
    const gates = reelGates(config, user);
    if (!gates.live) return Response.json({ state: 'restricted', reason: gates.reason });

    // A malformed id makes the query itself throw, which is just another way of
    // saying this link does not resolve.
    let link: any = null;
    try {
      const rows = await base44.asServiceRole.entities.BaddieLink.filter({ id: vibeId }, '-created_date', 1);
      link = rows[0] || null;
    } catch {
      return Response.json({ state: 'not_found' });
    }
    if (!link || link.category !== REEL_CATEGORY) return Response.json({ state: 'not_found' });

    const isOwner = !!user?.id && link.created_by_id === user.id;
    const ownerView = isOwner || user?.role === 'admin';

    const profile = link.profile_id
      ? (await base44.asServiceRole.entities.BaddieProfile.filter({ id: link.profile_id }, '-created_date', 1))[0] || null
      : null;

    // The same view count the feed shows for this vibe: one de-duplicated play
    // event per viewer who watched it.
    const viewCount = (await reelViewCounts(base44, [link.id])).get(link.id) || 0;

    // The viewer projection carries only public creator fields and the source
    // the server itself normalized. The locked variant ships no source at all.
    const lockedView = (extra: any) => ({
      vibe: {
        ...toFeedReel(link, profile, viewCount),
        url: null,
        embed_url: null,
        mux_playback_id: null,
        playback: emptyReelPlayback(),
      },
      ...extra,
    });
    const openView = (extra: any) => ({ vibe: toFeedReel(link, profile, viewCount), ...extra });

    // An unpublished entry is never resolved for a visitor.
    if (link.reel_status !== REEL_STATUS_PUBLISHED) {
      if (!ownerView) return Response.json({ state: 'unavailable' });
      return Response.json({ state: 'owner_preview', review_status: link.reel_status || 'draft', is_own: isOwner, ...openView({}) });
    }

    if (!ownerView) {
      // Hidden, member-protected (password / subscribers), 18+ and curated
      // example entries are not opened by a share link, and a vibe only comes
      // from a genuinely public profile.
      if (link.enabled === false) return Response.json({ state: 'unavailable' });
      if (link.access_level !== 'public' || link.is_18_plus === true || link.is_example === true) {
        return Response.json({ state: 'unavailable' });
      }
      if (!profileIsFeedEligible(profile)) return Response.json({ state: 'unavailable' });
    }

    let audience = 'public';
    const audienceRows = await base44.asServiceRole.entities.VibeAudience.filter({ vibe_id: link.id }, '-created_date', 1);
    if (audienceRows?.[0]?.audience) audience = audienceRows[0].audience;

    if (!ownerView && audience !== 'public') {
      let allowed = false;
      if (user?.id && audience === 'vip') {
        const ownProfile = (await base44.entities.BaddieProfile.filter({ created_by_id: user.id }, '-created_date', 1))[0] || null;
        const entitlement = await entitlementFor(base44, { userId: user.id, profile: ownProfile });
        allowed = !!entitlement?.premium;
      } else if (user?.id && audience === 'followers') {
        const follows = await base44.asServiceRole.entities.Follow.filter(
          { follower_user_id: user.id, profile_id: link.profile_id },
          '-created_date',
          1
        );
        allowed = (follows || []).length > 0;
      }
      if (!allowed) {
        return Response.json({ state: 'access_required', access: audience, signed_in: !!user?.id, ...lockedView({}) });
      }
    }

    const mediaState = reelMediaState(link);
    if (!reelIsPlayable(link)) {
      return Response.json({
        state: mediaState === REEL_MEDIA_PROCESSING ? (ownerView ? 'processing_owner' : 'processing') : 'no_video',
        media_state: mediaState,
        is_own: isOwner,
        ...lockedView({}),
      });
    }

    return Response.json({ state: 'playable', audience, is_own: isOwner, signed_in: !!user?.id, ...openView({}) });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}