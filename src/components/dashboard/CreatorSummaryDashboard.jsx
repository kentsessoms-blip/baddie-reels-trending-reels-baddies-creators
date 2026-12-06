import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { CreditCard, Heart, DollarSign, ShoppingCart, Loader2, Eye, MousePointerClick } from "lucide-react";

export default function CreatorSummaryDashboard({ user, profile }) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ taps: 0, followers: 0, earnings: 0, grossSales: 0, visits: 0, visitsWeek: 0, clicks: 0, clicksWeek: 0 });

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    (async () => {
      try {
        // Profile views and link clicks are counted by the server, never by
        // loading every row, and the last week is the same count on a date filter.
        const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
        const byProfile = (entity, query) =>
          profile?.id ? base44.entities[entity].count({ profile_id: profile.id, ...query }).catch(() => 0) : 0;
        const [tapCount, followerCount, storeAgg, visits, visitsWeek, clicks, clicksWeek] = await Promise.all([
          base44.entities.CardTap.count({ owner_id: user.id }).catch(() => 0),
          base44.entities.Follow.count({ target_user_id: user.id }).catch(() => 0),
          base44.entities.StoreOrder.aggregate({
            query: { creator_user_id: user.id },
            groupBy: "payment_status",
            sum: ["amount", "net_earnings"],
          }).catch(() => ({ rows: [] })),
          byProfile("ProfileVisit", {}),
          byProfile("ProfileVisit", { created_date: { $gte: since } }),
          byProfile("LinkClick", {}),
          byProfile("LinkClick", { created_date: { $gte: since } }),
        ]);
        if (cancelled) return;

        const rows = storeAgg.rows || [];
        let earnings = 0;
        let grossSales = 0;
        rows.forEach((row) => {
          grossSales += row.sum_amount || 0;
          if (row.payment_status === "paid") earnings += row.sum_net_earnings || row.sum_amount || 0;
        });

        setStats({ taps: tapCount, followers: followerCount, earnings, grossSales, visits, visitsWeek, clicks, clicksWeek });
      } catch {
        // silent — dashboard still renders zeros
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user?.id, profile?.id]);

  const fmt = (n) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n || 0);
  const usd = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n || 0);

  if (loading) {
    return <div className="grid place-items-center py-20"><Loader2 className="w-8 h-8 animate-spin text-fuchsia-400" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Creator Summary</h2>
          <p className="text-sm text-white/50 mt-1">
            Your performance at a glance{profile?.username ? ` · @${profile.username}` : ""}.
          </p>
        </div>
        <Link
          to="/creator/earnings"
          className="shrink-0 rounded-full border border-fuchsia-500/30 px-4 py-2 text-xs font-bold text-fuchsia-200 hover:border-fuchsia-400 hover:text-white"
        >
          Earnings →
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center gap-2 text-white/50">
            <CreditCard className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">Card Taps</span>
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{fmt(stats.taps)}</p>
          <p className="mt-1 text-xs text-white/40">Total NFC and QR taps on your cards</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center gap-2 text-white/50">
            <Heart className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">Followers</span>
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{fmt(stats.followers)}</p>
          <p className="mt-1 text-xs text-white/40">People following your profile</p>
        </div>
        <div className="rounded-2xl border border-fuchsia-500/20 bg-gradient-to-br from-fuchsia-500/10 to-pink-500/5 p-5">
          <div className="flex items-center gap-2 text-fuchsia-300/70">
            <DollarSign className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">Store Earnings</span>
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{usd(stats.earnings)}</p>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-white/40">
            <ShoppingCart className="w-3 h-3" />
            <span>Gross sales: {usd(stats.grossSales)}</span>
          </div>
          <p className="mt-1 text-xs text-white/30">Completed payouts · 0% platform fee</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center gap-2 text-white/50">
            <Eye className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">Profile Visits</span>
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{fmt(stats.visits)}</p>
          <p className="mt-1 text-xs text-white/40">
            {fmt(stats.visitsWeek)} in the last 7 days · people opening your profile
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center gap-2 text-white/50">
            <MousePointerClick className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">Link Clicks</span>
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{fmt(stats.clicks)}</p>
          <p className="mt-1 text-xs text-white/40">
            {fmt(stats.clicksWeek)} in the last 7 days · taps on your links
          </p>
        </div>
      </div>
    </div>
  );
}