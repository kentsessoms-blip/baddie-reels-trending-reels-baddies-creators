import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig } from '../../shared/shortsConfig.ts';
import { entitlementFor } from '../../shared/premiumTrial.ts';
import { mutedTagHits, normalizePreferences, reelMatchesPreferences } from '../../shared/feedPreferences.ts';
import { cleanInterests, interestMatchCount } from '../../shared/vibeInterests.ts';
import {
  publicReelFilter,
  reelGates,
  toFeedReel,
  reelViewCounts,
  profileIsFeedEligible,
  reelHasRenderableMedia,
  emptyReelPlayback,
  REEL_CATEGORY,
  REEL_CANDIDATE_LIMIT,
  REEL_FEED_LIMIT,
  REEL_THEMES,
  REEL_TRENDING_WINDOW_HOURS,
  REEL_STATUS_PUBLISHED,
} from '../../shared/reels.ts';
import { ensureReelThumbnails } from '../../shared/reelThumbnail.ts';
import { blockedUserIds } from '../../shared/userBlocks.ts';

// Public Baddie Reels feed (Phase 1 — embed-first).
//
// Only reels a human approved for the feed appear here, and only when their
// creator's profile is genuinely public. No video is hosted and nothing
// autoplays: every card embeds on tap. Trending uses real tap counts from
// ShortViewEvent inside a rolling window — never invented numbers.

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    let user: any = null;
    try {
      user = await base44.auth.me();
    } catch {
      user = null;
    }

    const body = await req.json().catch(() => ({}));
    const requestedTheme = String(body?.theme || "").toLowerCase();
    const theme = REEL_THEMES.includes(requestedTheme) ? requestedTheme : null;
    const rawSearch = String(body?.search || '').trim().slice(0, 60);
    const search = rawSearch.toLowerCase().replace(/^[#@]+/, "").replace(/[^a-z0-9_.\s-]/g, "").trim();
    const cursor = typeof body?.cursor === "string" && body.cursor.length <= 300 ? body.cursor : undefined;
    const { config } = await loadShortsConfig(base44);
    const gates = reelGates(config, user);
    const configView = {
      shorts_enabled: !!config.shorts_enabled,
      uploads_enabled: !!config.uploads_enabled,
      public_launch_enabled: !!config.public_launch_enabled,
      manual_review_required: !!config.manual_review_required,
      analytics_enabled: !!config.analytics_enabled,
    };

    if (!gates.live) {
      return Response.json({ restricted: true, reason: gates.reason, config: configView });
    }

    const collection = ['reposts', 'tagged'].includes(body?.collection) ? body.collection : null;
    let relationPage = null;
    if (collection) {
      if (!user?.id) return Response.json({ items: [], for_you: [], trending: [], sign_in_required: true });
      relationPage = await base44.asServiceRole.entities.VibeRelation.filter(
        collection === 'reposts' ? { type: 'repost', actor_user_id: user.id } : { type: 'tag', target_user_id: user.id },
        { sort: '-created_date', limit: REEL_FEED_LIMIT, cursor }
      );
    }
    const reelQuery: any = publicReelFilter(theme);
    if (relationPage) reelQuery.id = { $in: relationPage.items.map((row) => row.vibe_id) };
    if (search) {
      const pattern = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const creatorIds = [];
      if (!rawSearch.startsWith('#')) {
        let creatorCursor;
        do {
          // In-app search of the feed: a public, non-18+ page is findable by name
          // whether or not its owner also consents to crawler indexing.
          const page = await base44.asServiceRole.entities.BaddieProfile.filter({ visibility: 'public', is_age_restricted: { $ne: true }, adults_only: { $ne: true }, $or: [{ username: { $regex: pattern, $options: 'i' } }, { display_name: { $regex: pattern, $options: 'i' } }] }, { limit: 100, fields: ['id'], cursor: creatorCursor });
          creatorIds.push(...page.items.map(profile => profile.id));
          creatorCursor = page.has_more ? page.next_cursor : null;
        } while (creatorCursor);
      }
      const captionPattern = rawSearch.startsWith('#') ? `#${pattern}(?![a-z0-9_])` : pattern;
      reelQuery.$or = [
        ...(!rawSearch.startsWith('@') ? [{ label: { $regex: captionPattern, $options: 'i' } }, { description: { $regex: captionPattern, $options: 'i' } }] : []),
        { profile_id: { $in: creatorIds } },
      ];
    }
    const publishedPage = await base44.asServiceRole.entities.BaddieLink.filter(
      reelQuery,
      { sort: '-created_date', limit: REEL_FEED_LIMIT, cursor: relationPage ? undefined : cursor }
    );
    const published = (publishedPage.items || []).filter(
      (link: any) =>
        link.enabled !== false &&
        link.reel_status === REEL_STATUS_PUBLISHED &&
        link.category === REEL_CATEGORY
    );

    // Published is necessary but not sufficient: the stored entry must also carry
    // a real playable source. An image-only or unfinished entry is never shown as
    // a working reel, and it is never deleted or rewritten either — the count is
    // reported to admins so those stored rows can still be diagnosed and fixed.
    const hiddenUnplayable = published.filter((link: any) => !reelHasRenderableMedia(link)).length;
    const candidates = published.filter((link: any) => reelHasRenderableMedia(link));

    const profileIds = Array.from(new Set(candidates.map((l: any) => l.profile_id).filter(Boolean)));
    const profiles = profileIds.length
      ? await base44.asServiceRole.entities.BaddieProfile.filter({ id: { $in: profileIds } }, '-created_date', 100)
      : [];
    const profileById = new Map<string, any>((profiles || []).map((p: any) => [p.id, p]));

    // A reel only reaches the public feed from a genuinely public profile.
    const blockedIds = await blockedUserIds(base44, user?.id);
    const eligible = candidates.filter((link: any) => {
      const profile = profileById.get(link.profile_id);
      return profileIsFeedEligible(profile) && !blockedIds.has(String(profile.created_by_id));
    });
    const audienceRows = eligible.length
      ? await base44.asServiceRole.entities.VibeAudience.filter({ vibe_id: { $in: eligible.map((link: any) => link.id) } }, '-created_date', 100)
      : [];
    const audienceByVibe = new Map((audienceRows || []).map((record: any) => [record.vibe_id, record.audience || 'public']));

    let viewerPremium = false;
    let followedProfiles = new Set<string>();
    // The viewer's own feed preferences, read from their stored record — never
    // from the request — so the feed applies exactly what the member chose.
    let preferences: any = null;
    let preferencesSaved = false;
    // The viewer's own profile, for the cold-start interests stored on it.
    let ownProfile: any = null;
    if (user?.id) {
      ownProfile = (profiles || []).find((profile: any) => profile.created_by_id === user.id) || (await base44.entities.BaddieProfile.filter({ created_by_id: user.id }, '-created_date', 1))[0] || null;
      const entitlement = await entitlementFor(base44, { userId: user.id, profile: ownProfile });
      viewerPremium = !!entitlement?.premium;
      const follows = await base44.asServiceRole.entities.Follow.filter({ follower_user_id: user.id }, '-created_date', 1000);
      followedProfiles = new Set((follows || []).map((follow: any) => String(follow.profile_id)));
      const prefRows = await base44.asServiceRole.entities.VibeFeedPreference.filter({ user_id: user.id }, '-created_date', 1);
      preferences = normalizePreferences(prefRows?.[0]);
      preferencesSaved = !!prefRows?.[0];
    }

    // Search occurs only after the public-discovery and profile eligibility gates
    // have been enforced. Only public creator fields and published caption/title
    // text participate, never contact, billing, or private profile data.
    // Playability was already applied to reach `eligible`; audience and premium
    // gating then happens per viewer inside toViewerReel.
    const matching = eligible.filter((link: any) => reelMatchesPreferences(link, preferences));
    // A missing poster is filled from the provider (and cached on the record) so
    // no card renders as a blank frame. Failures fall back to a branded tile.
    await ensureReelThumbnails(base44, matching);
    const wantedTopics: string[] = preferences?.topics || [];
    const interests: string[] = cleanInterests(ownProfile?.vibe_interests);
    // Real view counts for the page being served, so a creator sees how many
    // people watched their vibe.
    const viewCounts = await reelViewCounts(base44, matching.map((link: any) => link.id));

    const toViewerReel = (link: any) => {
      const audience = audienceByVibe.get(link.id) || 'public';
      const allowed = audience === 'public' || (audience === 'vip' && viewerPremium) || (audience === 'followers' && followedProfiles.has(String(link.profile_id)));
      const feedReel = toFeedReel(link, profileById.get(link.profile_id), viewCounts.get(link.id) || 0);
      // A viewer who is not entitled to this audience gets no playback source at
      // all — the normalized source is cleared too, not just the raw fields.
      return allowed
        ? { ...feedReel, audience }
        : { ...feedReel, audience, access: audience, url: null, embed_url: null, mux_playback_id: null, playback: emptyReelPlayback() };
    };
    const items = matching.slice(0, REEL_FEED_LIMIT).map(toViewerReel);

    const windowStart = new Date(Date.now() - REEL_TRENDING_WINDOW_HOURS * 3600 * 1000).toISOString();
    const weightById = new Map<string, number>();
    try {
      const agg: any = await base44.asServiceRole.entities.ShortViewEvent.aggregate({
        query: {
          event_type: 'play',
          surface: { $in: ['reels_feed', 'profile'] },
          created_date: { $gte: windowStart },
        },
        groupBy: 'short_id',
        sum: 'weight',
        sort: '-sum_weight',
        limit: 40,
      });
      for (const row of agg?.rows || []) {
        const id = String(row.short_id || '');
        if (id) weightById.set(id, Number(row.sum_weight || 0));
      }
    } catch {
      // Trending is a nice-to-have: if the aggregate is unavailable the feed
      // still renders newest-first rather than failing.
      weightById.clear();
    }

    const hasWeights = weightById.size > 0;
    const trending = matching
      .filter((link: any) => (hasWeights ? (weightById.get(link.id) || 0) > 0 : Number(link.reel_tap_count || 0) > 0))
      .sort((a: any, b: any) => {
        const delta = hasWeights
          ? (weightById.get(b.id) || 0) - (weightById.get(a.id) || 0)
          : Number(b.reel_tap_count || 0) - Number(a.reel_tap_count || 0);
        return delta || new Date(b.created_date).getTime() - new Date(a.created_date).getTime();
      })
      .slice(0, REEL_FEED_LIMIT)
      .map((link: any) => ({ ...toViewerReel(link), trend_weight: weightById.get(link.id) || 0 }));

    const forYou = matching
      .slice()
      .sort((a: any, b: any) => {
        const followBoostA = followedProfiles.has(String(a.profile_id)) ? 1000000 : 0;
        const followBoostB = followedProfiles.has(String(b.profile_id)) ? 1000000 : 0;
        // A chosen topic lifts matching vibes above the rest of For You, while
        // still ranking below the creators this viewer already follows.
        const topicBoostA = wantedTopics.includes(String(a.subtitle || '')) ? 100000 : 0;
        const topicBoostB = wantedTopics.includes(String(b.subtitle || '')) ? 100000 : 0;
        // Cold-start interests: a vibe matching more of the member's chosen
        // categories ranks higher, below the creators they already follow.
        const interestBoostA = interestMatchCount(a, interests) * 50000;
        const interestBoostB = interestMatchCount(b, interests) * 50000;
        // Vibes carrying tags from ones they marked not interested sink, without
        // being hidden.
        const mutedPenaltyA = mutedTagHits(a, preferences) * 250000;
        const mutedPenaltyB = mutedTagHits(b, preferences) * 250000;
        const scoreA = followBoostA + topicBoostA + interestBoostA - mutedPenaltyA + (weightById.get(a.id) || Number(a.reel_tap_count || 0));
        const scoreB = followBoostB + topicBoostB + interestBoostB - mutedPenaltyB + (weightById.get(b.id) || Number(b.reel_tap_count || 0));
        return scoreB - scoreA || new Date(b.created_date).getTime() - new Date(a.created_date).getTime();
      })
      .slice(0, REEL_FEED_LIMIT)
      .map(toViewerReel);

    // Only the creators this member actually follows. Empty for a guest or a
    // member who follows nobody, so the tab can say so honestly.
    const following = user?.id
      ? matching
          .filter((link: any) => followedProfiles.has(String(link.profile_id)))
          .slice()
          .sort((a: any, b: any) => new Date(b.created_date).getTime() - new Date(a.created_date).getTime())
          .slice(0, REEL_FEED_LIMIT)
          .map(toViewerReel)
      : [];

    return Response.json({
      restricted: false,
      config: configView,
      items,
      for_you: forYou,
      trending,
      following,
      theme,
      search: rawSearch,
      next_cursor: relationPage ? (relationPage.has_more ? relationPage.next_cursor : null) : (publishedPage.has_more ? publishedPage.next_cursor : null),
      // Admins get a count of stored entries that have no playable media, so the
      // records can be diagnosed without exposing them to viewers.
      ...(user?.role === 'admin' ? { diagnostics: { hidden_unplayable: hiddenUnplayable } } : {}),
      viewer: {
        signed_in: !!user?.id,
        premium: viewerPremium,
        preferences: preferencesSaved ? preferences : null,
        interests,
      },
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}