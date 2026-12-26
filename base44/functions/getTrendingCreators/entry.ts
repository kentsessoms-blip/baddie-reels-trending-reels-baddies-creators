import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { waitUntil } from 'base44:runtime';
import {
  ORGANIZATION_ID,
  SHOWCASE_STATUS,
  TRENDING_SCORE,
  TRENDING_SNAPSHOT_MAX_HOURS,
  asArray,
  buildPublicCard,
  clampLimit,
  isShowcaseEligible,
  loadShowcaseConfig,
  publicCompetitionState,
  trendingReasons,
} from '../../shared/showcase.ts';

// "Trending on BaddieLink" — a bounded, recency-based score built only from
// signals this app actually records: profile visits, new first-party follows,
// link taps and valid Baddie Votes inside the window.
//
// Aggregates are the most rate-limited calls in the platform, so the computed
// ranking is cached in a snapshot: a fresh snapshot is served directly, a stale
// one is served immediately while the refresh runs after the response.

const SNAPSHOT_MAX_ROWS = 100;

async function computeRows(base44: any, windowDays: number) {
  const since = new Date(Date.now() - windowDays * 86400000).toISOString();
  const [visits, follows, clicks, votes] = await Promise.all([
    base44.asServiceRole.entities.ProfileVisit.aggregate({ query: { created_date: { $gte: since } }, groupBy: 'profile_id', limit: 200 }).catch(() => null),
    base44.asServiceRole.entities.Follow.aggregate({ query: { created_date: { $gte: since } }, groupBy: 'profile_id', limit: 200 }).catch(() => null),
    base44.asServiceRole.entities.LinkClick.aggregate({ query: { created_date: { $gte: since } }, groupBy: 'profile_id', limit: 200 }).catch(() => null),
    base44.asServiceRole.entities.BaddieVote.aggregate({ query: { created_date: { $gte: since }, status: 'valid' }, groupBy: 'profile_id', sum: ['weight'], limit: 200 }).catch(() => null),
  ]);

  const map: Record<string, any> = {};
  const bucket = (id: any) => {
    const key = String(id || '');
    if (!key) return null;
    if (!map[key]) map[key] = { profile_id: key, visits: 0, follows: 0, clicks: 0, votes: 0 };
    return map[key];
  };

  for (const row of (visits?.rows || [])) {
    const entry = bucket(row.profile_id);
    if (entry) entry.visits = Number(row.count || 0);
  }
  for (const row of (follows?.rows || [])) {
    const entry = bucket(row.profile_id);
    if (entry) entry.follows = Number(row.count || 0);
  }
  for (const row of (clicks?.rows || [])) {
    const entry = bucket(row.profile_id);
    if (entry) entry.clicks = Number(row.count || 0);
  }
  for (const row of (votes?.rows || [])) {
    const entry = bucket(row.profile_id);
    if (entry) entry.votes = Number(row.sum_weight || row.count || 0);
  }

  let totalSignals = 0;
  const rows = Object.values(map).map((row: any) => {
    const score =
      row.visits * TRENDING_SCORE.visits +
      row.follows * TRENDING_SCORE.follows +
      row.clicks * TRENDING_SCORE.clicks +
      row.votes * TRENDING_SCORE.votes;
    totalSignals += row.visits + row.follows + row.clicks + row.votes;
    return { ...row, score: Math.round(score * 100) / 100, reasons: trendingReasons(row) };
  });

  rows.sort((a: any, b: any) => b.score - a.score || String(a.profile_id).localeCompare(String(b.profile_id)));
  return { rows: rows.slice(0, SNAPSHOT_MAX_ROWS), totalSignals };
}

async function refreshSnapshot(base44: any, windowDays: number) {
  const { rows, totalSignals } = await computeRows(base44, windowDays);
  const payload = {
    config_key: 'trending',
    organization_id: ORGANIZATION_ID,
    computed_at: new Date().toISOString(),
    window_days: windowDays,
    total_signals: totalSignals,
    items: rows,
    description: 'Bounded recency ranking of first-party signals; refreshed on demand.',
  };
  const existing = asArray(await base44.asServiceRole.entities.ShowcaseTrendingSnapshot.filter({ config_key: 'trending' }, '-computed_at', 1));
  if (existing[0]) {
    await base44.asServiceRole.entities.ShowcaseTrendingSnapshot.update(existing[0].id, payload);
  } else {
    await base44.asServiceRole.entities.ShowcaseTrendingSnapshot.create(payload);
  }
  return payload;
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const config = await loadShowcaseConfig(base44);
    const limit = clampLimit(body?.limit, 8, 16);
    const competition = publicCompetitionState(config);

    if (!config.trending_enabled || !config.showcase_enabled) {
      return Response.json({
        state: 'disabled',
        items: [],
        note: 'Trending is switched off right now.',
        competition,
      });
    }

    const windowDays = Number(config.trending_window_days) || 7;
    const minSignals = Number(config.min_trending_signals) || 5;

    let snapshotRows: any[] = [];
    let totalSignals = 0;
    let computedAt: string | null = null;

    const snapshots = asArray(await base44.asServiceRole.entities.ShowcaseTrendingSnapshot.filter({ config_key: 'trending' }, '-computed_at', 1));
    const snapshot = snapshots[0] || null;

    if (snapshot && Array.isArray(snapshot.items) && snapshot.items.length) {
      snapshotRows = snapshot.items;
      totalSignals = Number(snapshot.total_signals || 0);
      computedAt = snapshot.computed_at || null;
      const ageHours = computedAt ? (Date.now() - new Date(computedAt).getTime()) / 3600000 : Infinity;
      if (ageHours > TRENDING_SNAPSHOT_MAX_HOURS) {
        waitUntil(refreshSnapshot(base44, windowDays).catch(() => null));
      }
    } else {
      const fresh = await refreshSnapshot(base44, windowDays);
      snapshotRows = fresh.items;
      totalSignals = fresh.total_signals;
      computedAt = fresh.computed_at;
    }

    if (!snapshotRows.length || totalSignals < minSignals) {
      return Response.json({
        state: 'insufficient_data',
        items: [],
        total_signals: totalSignals,
        computed_at: computedAt,
        note: 'Not enough recent activity on BaddieLink to rank trending Baddies yet. This updates automatically as members share their links.',
        competition,
      });
    }

    const ids = snapshotRows.slice(0, 60).map((row: any) => row.profile_id).filter(Boolean);
    const showcases = ids.length
      ? asArray(await base44.asServiceRole.entities.ShowcaseProfile.filter({
          organization_id: ORGANIZATION_ID,
          discovery_opt_in: true,
          showcase_status: SHOWCASE_STATUS.APPROVED,
          profile_id: { $in: ids },
        }, '-updated_date', 120))
      : [];
    if (!showcases.length) {
      return Response.json({
        state: 'insufficient_data',
        items: [],
        total_signals: totalSignals,
        computed_at: computedAt,
        note: 'Activity is being measured, but none of the recent Baddies have discovery switched on yet.',
        competition,
      });
    }

    const showcaseByProfile: Record<string, any> = {};
    for (const row of showcases) showcaseByProfile[row.profile_id] = row;

    const profileIds = showcases.map((row: any) => row.profile_id).filter(Boolean);
    const profiles = profileIds.length
      ? asArray(await base44.asServiceRole.entities.BaddieProfile.filter({ id: { $in: profileIds } }, '-created_date', 200))
      : [];
    const profileById: Record<string, any> = {};
    for (const p of profiles) profileById[p.id] = p;

    // Real internal BaddieLink follower counts for the trending page too.
    const followAgg = profileIds.length
      ? await base44.asServiceRole.entities.Follow.aggregate({ query: { profile_id: { $in: profileIds } }, groupBy: 'profile_id' }).catch(() => null)
      : null;
    const followsByProfile: Record<string, number> = {};
    for (const r of (followAgg?.rows || [])) {
      followsByProfile[r.profile_id] = Number(r.count || 0);
    }

    // Respect block relationships in trending as well as the directory.
    const viewer = await base44.auth.me().catch((error: any) => { if (error?.status === 401 || error?.status === 403) return null; throw error; });
    const excluded = new Set<string>();
    if (viewer?.id) {
      excluded.add(String(viewer.id));
      const [outgoing, incoming] = await Promise.all([
        base44.asServiceRole.entities.UserBlock.filter({ blocker_user_id: viewer.id }, '-created_date', 200),
        base44.asServiceRole.entities.UserBlock.filter({ blocked_user_id: viewer.id }, '-created_date', 200),
      ]);
      for (const block of [...asArray(outgoing), ...asArray(incoming)]) { if (block?.blocker_user_id) excluded.add(String(block.blocker_user_id)); if (block?.blocked_user_id) excluded.add(String(block.blocked_user_id)); }
    }
    const items: any[] = [];
    for (const row of snapshotRows) {
      if (items.length >= limit) break;
      const showcase = showcaseByProfile[row.profile_id];
      if (!showcase) continue;
      if (!isShowcaseEligible(showcase, profileById[row.profile_id]).eligible) continue;
      if (excluded.has(String(profileById[row.profile_id]?.created_by_id || ''))) continue;
      const card = buildPublicCard({ showcase, profile: profileById[row.profile_id], audience: null, votes: null, baddielink_followers: followsByProfile[row.profile_id] || 0 });
      items.push({ ...card, trending: { score: row.score, reasons: row.reasons || ['Recent activity'], window_days: windowDays } });
    }

    if (!items.length) {
      return Response.json({
        state: 'insufficient_data',
        items: [],
        total_signals: totalSignals,
        computed_at: computedAt,
        note: 'Recent activity is being measured but no trending Baddie is currently eligible for discovery.',
        competition,
      });
    }

    return Response.json({
      state: 'ok',
      items,
      total_signals: totalSignals,
      computed_at: computedAt,
      window_days: windowDays,
      note: `Ranked from BaddieLink activity in the last ${windowDays} days: profile views, new follows, link taps and Baddie Votes.`,
      competition,
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}