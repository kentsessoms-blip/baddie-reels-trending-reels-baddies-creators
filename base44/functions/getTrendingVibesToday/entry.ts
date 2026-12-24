import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { blockedUserIds } from '../../shared/userBlocks.ts';
import { loadShortsConfig } from '../../shared/shortsConfig.ts';
import {
  publicReelFilter,
  reelGates,
  toFeedReel,
  profileIsFeedEligible,
  reelIsPlayable,
  REEL_CATEGORY,
  REEL_STATUS_PUBLISHED,
} from '../../shared/reels.ts';

// "Trending today" for the BaddieVibes landing page: the vibes with the most
// recorded watches since the visitor's own midnight.
//
// Every number here comes from real play events (one row per viewer session) —
// nothing is estimated or invented. The same public gates the feed uses apply:
// a vibe must be published, enabled, public, playable, left open to everyone by
// its creator, and owned by a genuinely public profile. With no watches yet the
// board is simply empty, and the section says so rather than showing filler.

const DEFAULT_WINDOW_HOURS = 24;
// The page sends its local midnight, so the window is bounded server-side: a
// viewer's "today" can never be widened into a lifetime ranking.
const MAX_WINDOW_HOURS = 48;
const LEADERBOARD_SIZE = 8;
// Bounds the aggregation scan — the board only needs the top of the ranking.
const EVENT_SCAN_LIMIT = 200;
const AUDIENCE_PUBLIC = 'public';

function resolveSince(raw: any): string {
  const now = Date.now();
  const parsed = raw ? new Date(String(raw)).getTime() : NaN;
  const earliest = now - MAX_WINDOW_HOURS * 3600000;
  if (!Number.isFinite(parsed) || parsed >= now) {
    return new Date(now - DEFAULT_WINDOW_HOURS * 3600000).toISOString();
  }
  return new Date(Math.max(parsed, earliest)).toISOString();
}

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
    const { config } = await loadShortsConfig(base44);
    const gates = reelGates(config, user);
    if (!gates.live) {
      return Response.json({ state: 'unavailable', reason: gates.reason, items: [] });
    }

    const since = resolveSince(body?.since);

    // De-duplicated watches inside the window, counted per vibe.
    const events = await base44.asServiceRole.entities.ShortViewEvent.aggregate({
      query: { event_type: 'play', created_date: { $gte: since } },
      groupBy: 'short_id',
      limit: EVENT_SCAN_LIMIT,
    }).catch(() => null);

    const watchers = new Map<string, number>();
    for (const row of events?.rows || []) {
      const id = String(row.short_id || '');
      const count = Number(row.count || 0);
      if (id && count > 0) watchers.set(id, count);
    }
    // A little wider than the board itself so an ineligible top vibe is skipped
    // rather than leaving a gap.
    const rankedIds = Array.from(watchers.keys())
      .sort((a, b) => (watchers.get(b) || 0) - (watchers.get(a) || 0))
      .slice(0, LEADERBOARD_SIZE * 2);
    if (!rankedIds.length) return Response.json({ state: 'empty', since, items: [] });

    const links = (await base44.asServiceRole.entities.BaddieLink.filter(
      { ...publicReelFilter(), id: { $in: rankedIds } },
      { sort: '-created_date', limit: rankedIds.length }
    )).items || [];
    const linkById = new Map<string, any>(links.map((link: any) => [link.id, link]));

    const candidates = rankedIds
      .map((id) => linkById.get(id))
      .filter((link: any) => link
        && link.category === REEL_CATEGORY
        && link.reel_status === REEL_STATUS_PUBLISHED
        && reelIsPlayable(link));
    if (!candidates.length) return Response.json({ state: 'empty', since, items: [] });

    const profileIds = Array.from(new Set(candidates.map((link: any) => link.profile_id).filter(Boolean)));
    const profiles = profileIds.length
      ? (await base44.asServiceRole.entities.BaddieProfile.filter(
          { id: { $in: profileIds } },
          { sort: '-created_date', limit: 100 }
        )).items || []
      : [];
    const profileById = new Map<string, any>(profiles.map((profile: any) => [profile.id, profile]));

    // Audience is the creator's private choice: a public board only ever shows
    // vibes that were left open to everyone.
    const audienceRows = (await base44.asServiceRole.entities.VibeAudience.filter(
      { vibe_id: { $in: candidates.map((link: any) => link.id) } },
      { sort: '-created_date', limit: 100 }
    )).items || [];
    const audienceByVibe = new Map<string, string>(
      audienceRows.map((row: any) => [row.vibe_id, row.audience || AUDIENCE_PUBLIC])
    );

    const blockedIds = await blockedUserIds(base44, user?.id);
    const items: any[] = [];
    for (const link of candidates) {
      if (items.length >= LEADERBOARD_SIZE) break;
      if ((audienceByVibe.get(link.id) || AUDIENCE_PUBLIC) !== AUDIENCE_PUBLIC) continue;
      const owner = profileById.get(link.profile_id);
      if (!profileIsFeedEligible(owner) || blockedIds.has(String(owner.created_by_id))) continue;
      items.push({
        ...toFeedReel(link, profileById.get(link.profile_id)),
        views_today: watchers.get(link.id) || 0,
      });
    }
    if (!items.length) return Response.json({ state: 'empty', since, items: [] });

    return Response.json({ state: 'ok', since, items });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}