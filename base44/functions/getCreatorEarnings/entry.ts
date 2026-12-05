import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";

// Creator earnings dashboard: what fans actually paid this creator, and where
// that places them. Every figure is read from records the payment webhook
// writes (CreatorTip.status = "paid"), never from browser-supplied data.

const WINDOW_DAYS = 30;

function totalCents(agg: any) {
  return Number(agg?.rows?.[0]?.sum_amount_cents || 0);
}

function totalCount(agg: any) {
  return Number(agg?.rows?.[0]?.count || 0);
}

function rankOf(rows: any[], userId: string) {
  const list = (rows || [])
    .map((row: any) => ({
      user_id: String(row.creator_user_id || ""),
      cents: Number(row.sum_amount_cents || 0),
      count: Number(row.count || 0),
    }))
    .filter((row: any) => row.user_id && row.cents > 0)
    .sort((a: any, b: any) => b.cents - a.cents || b.count - a.count || a.user_id.localeCompare(b.user_id));
  const index = list.findIndex((row: any) => row.user_id === userId);
  if (index < 0) return { position: null, total: list.length, top_percent: null };
  return {
    position: index + 1,
    total: list.length,
    top_percent: Math.max(1, Math.ceil(((index + 1) / list.length) * 100)),
  };
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const paid = { creator_user_id: user.id, status: "paid" };
    const since = new Date(Date.now() - WINDOW_DAYS * 86400000).toISOString();

    const [profiles, allTime, window, recent, supporters, allRanks, windowRanks] = await Promise.all([
      base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: user.id }, "-created_date", 1).catch(() => []),
      base44.asServiceRole.entities.CreatorTip.aggregate({ query: paid, sum: ["amount_cents"] }).catch(() => null),
      base44.asServiceRole.entities.CreatorTip.aggregate({
        query: { ...paid, created_date: { $gte: since } },
        sum: ["amount_cents"],
      }).catch(() => null),
      base44.asServiceRole.entities.CreatorTip.filter(paid, { sort: "-paid_at", limit: 8 }).catch(() => ({ items: [] })),
      base44.asServiceRole.entities.CreatorTip.aggregate({
        query: paid,
        groupBy: "tipper_display_name",
        sum: ["amount_cents"],
        limit: 200,
      }).catch(() => null),
      base44.asServiceRole.entities.CreatorTip.aggregate({
        query: { status: "paid" },
        groupBy: "creator_user_id",
        sum: ["amount_cents"],
        limit: 500,
      }).catch(() => null),
      base44.asServiceRole.entities.CreatorTip.aggregate({
        query: { status: "paid", created_date: { $gte: since } },
        groupBy: "creator_user_id",
        sum: ["amount_cents"],
        limit: 500,
      }).catch(() => null),
    ]);

    const profile = (profiles || [])[0] || null;
    const allTimeCents = totalCents(allTime);
    const allTimeCount = totalCount(allTime);

    const topSupporters = (supporters?.rows || [])
      .map((row: any) => ({
        name: String(row.tipper_display_name || "").trim(),
        cents: Number(row.sum_amount_cents || 0),
        count: Number(row.count || 0),
      }))
      .filter((row: any) => row.cents > 0)
      .sort((a: any, b: any) => b.cents - a.cents)
      .slice(0, 5);

    return Response.json({
      creator: profile
        ? {
            username: profile.username || "",
            display_name: profile.display_name || "",
            photo_url: profile.photo_url || "",
            verified: !!profile.verified,
          }
        : null,
      tips: {
        all_time_cents: allTimeCents,
        all_time_count: allTimeCount,
        average_cents: allTimeCount > 0 ? Math.round(allTimeCents / allTimeCount) : 0,
        window_days: WINDOW_DAYS,
        window_cents: totalCents(window),
        window_count: totalCount(window),
        recent: (recent?.items || []).map((tip: any) => ({
          id: tip.id,
          amount_cents: Number(tip.amount_cents || 0),
          message: tip.message || "",
          tipper_name: tip.tipper_display_name || "",
          paid_at: tip.paid_at || tip.created_date || "",
        })),
        supporters: topSupporters,
      },
      // No fan-to-creator subscription is sold in this app: Premium is a
      // platform-wide membership a member buys for their own account, so no
      // subscription revenue can be attributed to a creator yet. Reported as
      // zero instead of inventing a share of membership payments.
      subscription: { revenue_cents: 0, sold: false },
      ranking: {
        all_time: rankOf(allRanks?.rows, user.id),
        window: rankOf(windowRanks?.rows, user.id),
      },
    });
  } catch (error: any) {
    console.error("getCreatorEarnings failed", { message: error?.message });
    return Response.json({ error: "Unable to load earnings" }, { status: 500 });
  }
}