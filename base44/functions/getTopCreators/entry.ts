import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";

// Public leaderboard: the creators fans are actually backing.
//
// Every number comes from records this app writes itself — paid tips, taps on
// published reels and real follows — and only creators who made their profile
// public are listed. Nothing is estimated and nothing is invented.

const WEIGHT = { tip_dollar: 10, tap: 1, follower: 3 };
const LIMIT_MAX = 20;
const CANDIDATES = 60;

function scoreOf(row: any) {
  return (
    (Number(row.tips_cents || 0) / 100) * WEIGHT.tip_dollar +
    Number(row.taps || 0) * WEIGHT.tap +
    Number(row.followers || 0) * WEIGHT.follower
  );
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const limit = Math.min(LIMIT_MAX, Math.max(3, Number(body?.limit) || 10));

    const [tips, taps, follows] = await Promise.all([
      base44.asServiceRole.entities.CreatorTip.aggregate({
        query: { status: "paid" },
        groupBy: "creator_user_id",
        sum: ["amount_cents"],
        limit: 500,
      }).catch(() => null),
      base44.asServiceRole.entities.BaddieLink.aggregate({
        query: { category: "reel", reel_status: "published" },
        groupBy: "created_by_id",
        sum: ["reel_tap_count"],
        limit: 500,
      }).catch(() => null),
      base44.asServiceRole.entities.Follow.aggregate({
        groupBy: "target_user_id",
        limit: 500,
      }).catch(() => null),
    ]);

    const map: Record<string, any> = {};
    const bucket = (id: any) => {
      const key = String(id || "");
      if (!key) return null;
      if (!map[key]) map[key] = { user_id: key, tips_cents: 0, tips_count: 0, taps: 0, followers: 0 };
      return map[key];
    };

    for (const row of (tips?.rows || [])) {
      const entry = bucket(row.creator_user_id);
      if (!entry) continue;
      entry.tips_cents = Number(row.sum_amount_cents || 0);
      entry.tips_count = Number(row.count || 0);
    }
    for (const row of (taps?.rows || [])) {
      const entry = bucket(row.created_by_id);
      if (entry) entry.taps = Number(row.sum_reel_tap_count || 0);
    }
    for (const row of (follows?.rows || [])) {
      const entry = bucket(row.target_user_id);
      if (entry) entry.followers = Number(row.count || 0);
    }

    const ranked = Object.values(map)
      .map((row: any) => ({ ...row, score: Math.round(scoreOf(row) * 100) / 100 }))
      .filter((row: any) => row.score > 0)
      .sort(
        (a: any, b: any) =>
          b.score - a.score ||
          b.tips_cents - a.tips_cents ||
          b.followers - a.followers ||
          a.user_id.localeCompare(b.user_id)
      );

    if (!ranked.length) return Response.json({ items: [], ranked_creators: 0 });

    const userIds = ranked.slice(0, CANDIDATES).map((row: any) => row.user_id);
    const profiles = await base44.asServiceRole.entities.BaddieProfile.filter(
      { created_by_id: { $in: userIds }, visibility: "public" },
      "-created_date",
      200
    ).catch(() => []);

    // A profile is only listed when its owner published it and it is not behind
    // the 18+ gate: the leaderboard is a public surface.
    const profileByUser: Record<string, any> = {};
    for (const profile of (profiles || [])) {
      if (profile.is_age_restricted) continue;
      if (!profile.username) continue;
      if (!profileByUser[profile.created_by_id]) profileByUser[profile.created_by_id] = profile;
    }

    const items: any[] = [];
    for (const row of ranked) {
      const profile = profileByUser[row.user_id];
      if (!profile) continue;
      items.push({
        rank: items.length + 1,
        user_id: row.user_id,
        username: profile.username,
        display_name: profile.display_name || profile.username,
        photo_url: profile.photo_url || "",
        verified: !!profile.verified,
        tips_cents: row.tips_cents,
        tips_count: row.tips_count,
        taps: row.taps,
        followers: row.followers,
        score: row.score,
      });
      if (items.length >= limit) break;
    }

    return Response.json({ items, ranked_creators: ranked.length });
  } catch (error: any) {
    console.error("getTopCreators failed", { message: error?.message });
    return Response.json({ error: "Unable to load the leaderboard" }, { status: 500 });
  }
}