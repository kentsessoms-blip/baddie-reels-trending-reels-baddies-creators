// Baddie Shorts Phase 1 ranking — server-side only.
//
// Explicit, documented, bounded weights. No ranking signal uses exact location,
// teen signals, or any attribute of the viewer beyond their block list and
// explicit follows. De-duplicated counters only; removed/private/ineligible
// content is filtered OUT BEFORE ranking, never after.

export const EVENT_WEIGHTS: Record<string, number> = {
  impression: 0,
  play: 0,
  "3_second_view": 0.2,
  "25_percent": 0.5,
  "50_percent": 0.8,
  "75_percent": 1,
  completed: 2,
  replay: 1.2,
  like: 3,
  comment: 4,
  share: 5,
  save: 4.5,
  follow_after_view: 6,
};

// Smoothing so a single like on one impression cannot dominate the feed.
export const PRIOR_STRENGTH = 100;
export const PRIOR_RATE = 0.05;
// Freshness decays with a 36-hour half-life; bounded so it never exceeds 2.5x.
export const FRESHNESS_WEIGHT = 1.5;
export const FRESHNESS_HALF_LIFE_HOURS = 36;
// Trending looks at a rolling 7-day window and needs real data before ranking.
export const TRENDING_WINDOW_HOURS = 168;
export const TRENDING_MIN_EVENTS = 10;
export const FEED_PAGE_SIZE = 10;
export const FEED_MAX_PAGE_SIZE = 20;
export const CANDIDATE_POOL_LIMIT = 120;

export function dedupeKey(shortId: string, viewerKey: string, type: string): string {
  return `${shortId}:${viewerKey}:${type}`;
}

export function engagementScore(short: any): number {
  const count = (field: string) => Number(short?.[field] || 0);
  return (
    count("like_count") * EVENT_WEIGHTS.like +
    count("comment_count") * EVENT_WEIGHTS.comment +
    count("share_count") * EVENT_WEIGHTS.share +
    count("save_count") * EVENT_WEIGHTS.save +
    count("follow_count") * EVENT_WEIGHTS.follow_after_view +
    count("completion_count") * EVENT_WEIGHTS.completed +
    count("replay_count") * EVENT_WEIGHTS.replay +
    count("view_75_count") * EVENT_WEIGHTS["75_percent"] +
    count("view_50_count") * EVENT_WEIGHTS["50_percent"] +
    count("view_25_count") * EVENT_WEIGHTS["25_percent"] +
    count("view_3s_count") * EVENT_WEIGHTS["3_second_view"]
  );
}

export function freshnessMultiplier(publishedAt: string | undefined): number {
  if (!publishedAt) return 1;
  const ageHours = Math.max(0, (Date.now() - new Date(publishedAt).getTime()) / 3600000);
  return 1 + FRESHNESS_WEIGHT * Math.pow(0.5, ageHours / FRESHNESS_HALF_LIFE_HOURS);
}

export function smoothedRate(score: number, impressions: number): number {
  return (score + PRIOR_STRENGTH * PRIOR_RATE) / (impressions + PRIOR_STRENGTH);
}

export function forYouScore(short: any): number {
  return smoothedRate(engagementScore(short), Number(short?.impression_count || 0)) * freshnessMultiplier(short?.published_at);
}

/** For You: engagement quality, smoothed, freshness-weighted. */
export function rankForYou(shorts: any[]): any[] {
  return [...shorts]
    .map((s) => ({ s, score: forYouScore(s) }))
    .sort((a, b) => b.score - a.score || new Date(b.s.published_at || 0).getTime() - new Date(a.s.published_at || 0).getTime())
    .map((x) => x.s);
}

/** Following: chronological, no ranking — you see what you chose to follow. */
export function rankFollowing(shorts: any[]): any[] {
  return [...shorts].sort(
    (a, b) => new Date(b.published_at || b.created_date || 0).getTime() - new Date(a.published_at || a.created_date || 0).getTime()
  );
}

/** Trending: rolling window weighted engagement with a minimum data threshold. */
export function trendingEligible(short: any, windowEvents: number): boolean {
  return windowEvents >= TRENDING_MIN_EVENTS && Number(short?.impression_count || 0) >= 20;
}

export function rankTrending(shorts: any[], windowWeights: Record<string, number>): any[] {
  return [...shorts]
    .map((s) => ({ s, score: Number(windowWeights[s.id] || 0) }))
    .filter((x) => trendingEligible(x.s, x.score))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.s);
}

export function encodeCursor(payload: Record<string, any>): string {
  return btoa(JSON.stringify(payload)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeCursor(cursor: string | null | undefined): any {
  if (!cursor) return null;
  try {
    let s = String(cursor).replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    return JSON.parse(atob(s));
  } catch {
    return null;
  }
}

export function clampPageSize(value: any): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return FEED_PAGE_SIZE;
  return Math.min(Math.floor(n), FEED_MAX_PAGE_SIZE);
}