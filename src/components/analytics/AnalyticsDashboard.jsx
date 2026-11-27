import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Eye, Nfc, QrCode, MousePointerClick, TrendingUp, Compass, CalendarDays, Smartphone } from "lucide-react";
import { computeStats } from "@/lib/analyticsStats";
import AnalyticsMetrics from "@/components/analytics/AnalyticsMetrics";
import { LazyPerformanceChart, LazyDailyPerformancePanel, ChartSuspense } from "@/components/charts/lazyCharts";
import PlatformClicks from "@/components/analytics/PlatformClicks";
import TopLinks from "@/components/analytics/TopLinks";
import BaddieLinkPerformance from '@/components/analytics/BaddieLinkPerformance';
import VibesAnalyticsSummary from '@/components/analytics/VibesAnalyticsSummary';


const RANGES = [
  { id: "7", label: "7 days", days: 7 },
  { id: "30", label: "30 days", days: 30 },
  { id: "90", label: "90 days", days: 90 },
  { id: "all", label: "Lifetime", days: null },
];

export default function AnalyticsDashboard({ profile }) {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [rangeId, setRangeId] = useState("30");
  useEffect(() => {
    setFailed(false);
    Promise.all([
      base44.entities.ProfileVisit.filter({ profile_id: profile.id }, "-created_date", 5000),
      base44.entities.LinkClick.filter({ profile_id: profile.id }, "-created_date", 5000),
      base44.entities.BaddieLink.filter({ profile_id: profile.id }, "order", 200),
      base44.entities.CardTap.filter({ profile_id: profile.id }, "-created_date", 5000),
      base44.entities.NfcCard.filter({ owner_id: profile.created_by_id }, '-created_date', 100),
    ]).then(([visits, clicks, links, taps, cards]) => setData({ visits, clicks, links, taps, cards })).catch(() => setFailed(true));
  }, [profile.id]);
  const range = RANGES.find((r) => r.id === rangeId);
  const stats = useMemo(() => (data ? computeStats(data, range.days) : null), [data, range]);

  if (failed) return <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-rose-200">Analytics could not be loaded. Please refresh and try again.</div>;
  if (!stats) return <div className="h-48 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-fuchsia-400" /></div>;

  return <div className="space-y-5">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><h2 className="text-2xl font-black">Profile analytics</h2><p className="text-white/55 mt-1">Views and clicks on your Baddie Profile, plus taps and scans through BaddieLinks.</p></div>
      <div className="flex rounded-full border border-white/10 bg-white/5 p-1">{RANGES.map((r) => <button key={r.id} onClick={() => setRangeId(r.id)} className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${r.id === rangeId ? "bg-fuchsia-500 text-white" : "text-white/60 hover:text-white"}`}>{r.label}</button>)}</div>
    </div>
    <VibesAnalyticsSummary />
    <AnalyticsMetrics metrics={[
      { label: "Profile views", value: stats.views, icon: Eye },
      { label: "NFC taps", value: stats.nfcTaps, icon: Nfc },
      { label: "QR scans", value: stats.qrScans, icon: QrCode },
      { label: "Link clicks", value: stats.clicks, icon: MousePointerClick },
    ]} />
    <AnalyticsMetrics metrics={[
      { label: "Top link", value: stats.topLink || "—", icon: TrendingUp },
      { label: "Top traffic source", value: stats.topSource || "—", icon: Compass },
      { label: "Top day", value: stats.topDay || "—", icon: CalendarDays },
      { label: "Top device", value: stats.topDevice || "—", icon: Smartphone },
    ]} />
    <ChartSuspense><LazyDailyPerformancePanel series={stats.series} days={range.days} /></ChartSuspense>
    <ChartSuspense><LazyPerformanceChart series={stats.series} title={range.days ? `Last ${range.label}` : "Lifetime"} /></ChartSuspense>
    <PlatformClicks rows={stats.platforms} />
    <TopLinks rows={stats.linkRows} />
    <BaddieLinkPerformance cards={data.cards} taps={data.taps} days={range.days} />
  </div>;
}