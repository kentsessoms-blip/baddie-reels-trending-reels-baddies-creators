import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig } from '../../shared/shortsConfig.ts';
import { entitlementFor } from '../../shared/premiumTrial.ts';
import {
  publicReelFilter,
  reelGates,
  toFeedReel,
  profileIsFeedEligible,
  REEL_CATEGORY,
  REEL_CANDIDATE_LIMIT,
  REEL_FEED_LIMIT,
  REEL_THEMES,
  REEL_TRENDING_WINDOW_HOURS,
  REEL_STATUS_PUBLISHED,
} from '../../shared/reels.ts';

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

    const published = await base44.asServiceRole.entities.BaddieLink.filter(
      publicReelFilter(theme),
      '-created_date',
      REEL_CANDIDATE_LIMIT
    );
    const candidates = (published || []).filter(
      (link: any) => link.enabled !== false && link.reel_status === REEL_STATUS_PUBLISHED && link.category === REEL_CATEGORY
    );

    const profileIds = Array.from(new Set(candidates.map((l: any) => l.profile_id).filter(Boolean)));
    const profiles = profileIds.length
      ? await base44.asServiceRole.entities.BaddieProfile.filter({ id: { $in: profileIds } }, '-created_date', 100)
      : [];
    const profileById = new Map<string, any>((profiles || []).map((p: any) => [p.id, p]));

    // A reel only reaches the public feed from a genuinely public profile.
    const eligible = candidates.filter((link: any) => profileIsFeedEligible(profileById.get(link.profile_id)));

    const items = eligible.slice(0, REEL_FEED_LIMIT).map((link: any) => toFeedReel(link, profileById.get(link.profile_id)));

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
    const trending = eligible
      .filter((link: any) => (hasWeights ? (weightById.get(link.id) || 0) > 0 : Number(link.reel_tap_count || 0) > 0))
      .sort((a: any, b: any) => {
        const delta = hasWeights
          ? (weightById.get(b.id) || 0) - (weightById.get(a.id) || 0)
          : Number(b.reel_tap_count || 0) - Number(a.reel_tap_count || 0);
        return delta || new Date(b.created_date).getTime() - new Date(a.created_date).getTime();
      })
      .slice(0, REEL_FEED_LIMIT)
      .map((link: any) => ({ ...toFeedReel(link, profileById.get(link.profile_id)), trend_weight: weightById.get(link.id) || 0 }));

    let viewerPremium = false;
    if (user?.id) {
      const ownProfile =
        (profiles || []).find((p: any) => p.created_by_id === user.id) ||
        (await base44.entities.BaddieProfile.filter({ created_by_id: user.id }, '-created_date', 1))[0] ||
        null;
      const entitlement = await entitlementFor(base44, { userId: user.id, profile: ownProfile });
      viewerPremium = !!entitlement?.premium;
    }

    return Response.json({
      restricted: false,
      config: configView,
      items,
      trending,
      theme,
      viewer: { signed_in: !!user?.id, premium: viewerPremium },
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}