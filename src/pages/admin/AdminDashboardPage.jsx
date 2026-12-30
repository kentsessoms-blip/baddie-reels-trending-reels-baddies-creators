import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Loader2, ArrowRight, Users, Crown, Star, Gift, TrendingUp, DollarSign, Video, AlertTriangle } from "lucide-react";
import { Image } from "@/components/ui/image";
import { reelThumbnailUrl, REEL_PLATFORM_META } from "@/lib/reels";

import AdminLocationBrowser from '@/components/admin/AdminLocationBrowser';
import { LazyAdminTapTraffic, ChartSuspense } from '@/components/charts/lazyCharts';
import AdminDashboard from '@/components/admin/AdminDashboard';
import AdminAssistantPanel from '@/components/admin/AdminAssistantPanel';

const TIER_PRICE = { premium: 10, vip: 19.99 };

const KPI = ({ icon: Icon, label, value, sub, accent }) => (
  <div className="p-4 rounded-xl border border-white/10 bg-white/[0.03]">
    <div className="flex items-center gap-2 mb-2">
      <Icon className={`h-4 w-4 ${accent || "text-white/40"}`} />
      <p className="text-[10px] uppercase tracking-wider text-white/50">{label}</p>
    </div>
    <p className="text-2xl font-black">{value}</p>
    {sub && <p className="text-[10px] text-white/40 mt-1">{sub}</p>}
  </div>
);

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const now = new Date();
      const startToday = new Date(now); startToday.setHours(0, 0, 0, 0);
      const startWeek = new Date(now.getTime() - 7 * 864e5);
      const [stats, trialData, vibesToday, vibesWeek, pendingMod, recentPage, reelsRes] = await Promise.all([
        base44.functions.invoke("adminUserManagement", { action: "stats" }).then(r => r.data).catch(() => null),
        base44.functions.invoke("adminVibesTrial", {}).then(r => r.data).catch(() => null),
        base44.entities.BaddieLink.count({ category: "reel", created_date: { $gte: startToday.toISOString() } }).catch(() => 0),
        base44.entities.BaddieLink.count({ category: "reel", created_date: { $gte: startWeek.toISOString() } }).catch(() => 0),
        base44.entities.BaddieLink.count({ reel_status: "pending_review" }).catch(() => 0),
        base44.entities.BaddieProfile.filter({}, { sort: "-created_date", limit: 10 }).then(p => p.items || []).catch(() => []),
        base44.functions.invoke("adminReels", { action: "list" }).then(r => r.data).catch(() => null),
      ]);
      const perTier = stats?.per_tier || {};
      const premiumCount = perTier.premium || 0;
      const vipCount = perTier.vip || 0;
      const mrr = premiumCount * TIER_PRICE.premium + vipCount * TIER_PRICE.vip;
      const activeTrials = (trialData?.claims || []).filter(c => c.status === "active" && new Date(c.expires_at) > now).length;
      setData({
        totalMembers: stats?.total ?? 0, premiumCount, vipCount, mrr,
        activeTrials, conversions: trialData?.converted_count || 0,
        vibesToday, vibesWeek, pendingMod,
        recentProfiles: recentPage,
        pendingReels: (reelsRes?.pending || []).slice(0, 10),
      });
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="grid place-items-center py-20"><Loader2 className="w-7 h-7 animate-spin text-fuchsia-400" /></div>;
  if (!data) return <p className="text-white/50 text-sm">Couldn't load dashboard metrics.</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-white/50 mt-1">Live overview of BaddieLink members, revenue, and content.</p>
      </div>
      <AdminAssistantPanel />
      <AdminDashboard />
      <AdminLocationBrowser />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <KPI icon={Users} label="Total members" value={data.totalMembers} />
        <KPI icon={Crown} label="Premium" value={data.premiumCount} accent="text-fuchsia-400" />
        <KPI icon={Star} label="VIP" value={data.vipCount} accent="text-amber-400" />
        <KPI icon={Gift} label="Active trials" value={data.activeTrials} />
        <KPI icon={TrendingUp} label="Trial → Premium" value={data.conversions} accent="text-emerald-400" />
        <KPI icon={DollarSign} label="MRR (approx)" value={`$${data.mrr.toFixed(2)}`} sub={`Premium $10 + VIP $19.99`} />
        <KPI icon={Video} label="Vibes today" value={data.vibesToday} />
        <KPI icon={Video} label="Vibes this week" value={data.vibesWeek} />
        <KPI icon={AlertTriangle} label="Pending moderation" value={data.pendingMod} accent={data.pendingMod > 0 ? "text-fuchsia-400" : ""} />
      </div>
      <ChartSuspense label="Loading tap traffic">
        <LazyAdminTapTraffic />
      </ChartSuspense>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-white/10 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-white/[0.02]">
            <h2 className="font-semibold text-sm">Latest signups</h2>
            <Link to="/admin/members" className="text-xs text-fuchsia-400 hover:underline flex items-center gap-1">All members <ArrowRight className="h-3 w-3" /></Link>
          </div>
          <div className="divide-y divide-white/5">
            {data.recentProfiles.length === 0 && <p className="px-4 py-8 text-center text-white/40 text-sm">No profiles yet.</p>}
            {data.recentProfiles.map(p => (
              <div key={p.id} className="px-4 py-3 flex items-center gap-3 hover:bg-white/[0.02]">
                <div className="w-9 h-9 rounded-full bg-fuchsia-500/20 grid place-items-center text-xs font-bold text-fuchsia-300 shrink-0 overflow-hidden">
                  {p.photo_url ? <Image src={p.photo_url} alt="" className="h-full w-full object-cover" fittingType="fill" /> : (p.display_name?.[0] || "?").toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{p.display_name || "Unnamed"}</p>
                  <p className="text-xs text-fuchsia-400 truncate">@{p.username || "—"}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border ${p.subscription_plan === "premium" ? "border-fuchsia-400/30 bg-fuchsia-500/10 text-fuchsia-200" : p.subscription_plan === "vip" ? "border-amber-400/30 bg-amber-500/10 text-amber-200" : "border-white/10 bg-white/5 text-white/50"}`}>{p.subscription_plan || "free"}</span>
                  <p className="text-[10px] text-white/30 mt-1">{new Date(p.created_date).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-white/[0.02]">
            <h2 className="font-semibold text-sm">Pending moderation</h2>
            <Link to="/admin/moderation" className="text-xs text-fuchsia-400 hover:underline flex items-center gap-1">Full queue <ArrowRight className="h-3 w-3" /></Link>
          </div>
          <div className="divide-y divide-white/5">
            {data.pendingReels.length === 0 && <p className="px-4 py-8 text-center text-white/40 text-sm">Nothing waiting for review.</p>}
            {data.pendingReels.map(r => (
              <div key={r.id} className="px-4 py-3 flex items-center gap-3 hover:bg-white/[0.02]">
                <span className="block w-10 aspect-[9/16] rounded overflow-hidden border border-white/10 bg-black/40 shrink-0">
                  {reelThumbnailUrl(r) ? <Image src={reelThumbnailUrl(r)} alt="" className="h-full w-full object-cover" fittingType="fill" /> : <span className="grid h-full w-full place-items-center text-[8px] text-white/40">{REEL_PLATFORM_META[r.platform]?.label || "Vibe"}</span>}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{r.title}</p>
                  <p className="text-xs text-white/50 truncate">@{r.creator?.username || "unknown"} · {r.platform_label}</p>
                </div>
                <p className="text-[10px] text-white/30 shrink-0">{r.submitted_at ? new Date(r.submitted_at).toLocaleDateString() : ""}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}