import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig } from '../../shared/shortsConfig.ts';
import { getShortsEntitlement } from '../../shared/shortsAccess.ts';
import {
  PUBLISHED_PUBLIC_FILTER,
  toPublicShort,
} from '../../shared/shortsView.ts';
import {
  rankForYou,
  rankFollowing,
  rankTrending,
  encodeCursor,
  decodeCursor,
  clampPageSize,
  CANDIDATE_POOL_LIMIT,
  TRENDING_WINDOW_HOURS,
} from '../../shared/shortsRanking.ts';

// Server-authorized cross-organization public feed.
// Only explicitly published, moderation-cleared, public videos qualify. Removed,
// private, unapproved and teen-ineligible content is excluded BEFORE ranking.
// Every page is a cursor page; no full-collection reads.

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { config } = await loadShortsConfig(base44);
    const entitlement = await getShortsEntitlement(base44, user, config);
    if (!entitlement.allowed) return Response.json({ restricted: true, reason: entitlement.reason }, { status: 403 });

    // Creator-scoped reads (the Shorts section on a creator profile) use the
    // exact same eligibility filters and block list as the feed — a profile
    // section is never a looser rule set.
    const creatorUserId = String(body?.creator_user_id || '').slice(0, 64);

    const tab = ['for_you', 'following', 'trending'].includes(body?.tab) ? body.tab : 'for_you';
    const limit = clampPageSize(body?.limit);
    const cursor = decodeCursor(body?.cursor);
    const offset = Number(cursor?.o || 0);
    // HBCU/College tabs are intentionally NOT exposed in Phase 1.

    const [outgoing, incoming] = await Promise.all([
      base44.asServiceRole.entities.UserBlock.filter({ blocker_user_id: user.id }, '-created_date', 200),
      base44.asServiceRole.entities.UserBlock.filter({ blocked_user_id: user.id }, '-created_date', 200),
    ]);
    const blockedIds = new Set<string>([
      ...outgoing.map((r: any) => r.blocked_user_id),
      ...incoming.map((r: any) => r.blocker_user_id),
    ]);

    let candidates: any[] = [];
    let trendingUnavailable = false;

    if (tab === 'following') {
      const follows = await base44.entities.Follow.filter({ follower_user_id: user.id }, '-created_date', 300);
      const followingIds = Array.from(new Set(follows.map((f: any) => f.target_user_id))).filter(Boolean);
      if (!followingIds.length) {
        return Response.json({ tab, items: [], next_cursor: null, has_more: false, following_count: 0 });
      }
      candidates = await base44.asServiceRole.entities.BaddieShort.filter(
        { ...PUBLISHED_PUBLIC_FILTER, creator_user_id: { $in: followingIds } },
        '-published_at',
        100
      );
      candidates = rankFollowing(candidates);
    } else if (tab === 'trending') {
      const since = new Date(Date.now() - TRENDING_WINDOW_HOURS * 3600000).toISOString();
      const windowWeights: Record<string, number> = {};
      try {
        const agg = await base44.asServiceRole.entities.ShortViewEvent.aggregate({
          query: {
            created_date: { $gte: since },
            event_type: {
              $in: ['like', 'comment', 'share', 'save', 'completed', 'replay', 'follow_after_view', '75_percent', '50_percent', '25_percent', '3_second_view'],
            },
          },
          groupBy: 'short_id',
          sum: ['weight'],
          sort: '-sum_weight',
          limit: 100,
        });
        for (const row of agg?.rows || []) {
          if (row?.short_id) windowWeights[row.short_id] = Number(row.sum_weight || 0);
        }
      } catch {
        trendingUnavailable = true;
      }
      const ids = Object.keys(windowWeights);
      if (!ids.length) {
        return Response.json({ tab, items: [], next_cursor: null, has_more: false, trending_unavailable: trendingUnavailable });
      }
      const rows = await base44.asServiceRole.entities.BaddieShort.filter(
        { ...PUBLISHED_PUBLIC_FILTER, id: { $in: ids } },
        '-created_date',
        100
      );
      candidates = rankTrending(rows, windowWeights);
    } else {
      const rows = await base44.asServiceRole.entities.BaddieShort.filter(
        { ...PUBLISHED_PUBLIC_FILTER, ...(creatorUserId ? { creator_user_id: creatorUserId } : {}) },
        '-created_date',
        CANDIDATE_POOL_LIMIT
      );
      candidates = creatorUserId ? rankFollowing(rows) : rankForYou(rows);
    }

    const eligible = candidates.filter((s: any) => !blockedIds.has(s.creator_user_id));
    const page = eligible.slice(offset, offset + limit);
    const hasMore = eligible.length > offset + limit;

    // Viewer state for exactly this page — two bounded reads, never per item.
    const shortIds = page.map((s: any) => s.id);
    const usernames = Array.from(new Set(page.map((s: any) => s.creator_username).filter(Boolean)));
    const [engagement, follows, profiles] = await Promise.all([
      shortIds.length
        ? base44.asServiceRole.entities.ShortEngagement.filter(
            { user_id: user.id, short_id: { $in: shortIds }, type: { $in: ['like', 'save'] } },
            '-created_date',
            200
          )
        : Promise.resolve([]),
      base44.entities.Follow.filter({ follower_user_id: user.id }, '-created_date', 300),
      usernames.length
        ? base44.asServiceRole.entities.BaddieProfile.filter({ username: { $in: usernames } }, '-created_date', 100)
        : Promise.resolve([]),
    ]);

    const likedIds = new Set(engagement.filter((e: any) => e.type === 'like').map((e: any) => e.short_id));
    const savedIds = new Set(engagement.filter((e: any) => e.type === 'save').map((e: any) => e.short_id));
    const followingSet = new Set(follows.map((f: any) => f.target_user_id));
    const profileMap: Record<string, any> = {};
    for (const p of profiles) {
      const isPublicProfile = (p.visibility || (p.is_private ? 'private' : 'public')) === 'public';
      profileMap[p.username] = isPublicProfile
        ? { id: p.id, username: p.username, display_name: p.display_name, photo_url: p.photo_url, verified: p.verified === true }
        : { username: p.username, gated: true };
    }

    const items = page.map((s: any) => ({
      ...toPublicShort(s, s.creator_username ? profileMap[s.creator_username] : null),
      viewer: {
        liked: likedIds.has(s.id),
        saved: savedIds.has(s.id),
        following: followingSet.has(s.creator_user_id),
        is_own: s.creator_user_id === user.id,
      },
    }));

    return Response.json({
      tab,
      items,
      next_cursor: hasMore ? encodeCursor({ o: offset + limit }) : null,
      has_more: hasMore,
      trending_unavailable: trendingUnavailable,
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}