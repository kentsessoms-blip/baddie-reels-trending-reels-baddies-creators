import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";
import AnalyticsMetrics from "@/components/analytics/AnalyticsMetrics";
import PerformanceChart from "@/components/analytics/PerformanceChart";
import TopLinks from "@/components/analytics/TopLinks";

export default function AnalyticsDashboard({ profile }) {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
    Promise.all([
      base44.entities.ProfileVisit.filter({ profile_id: profile.id }, "-created_date", 1000),
      base44.entities.LinkClick.filter({ profile_id: profile.id }, "-created_date", 1000),
      base44.entities.BaddieLink.filter({ profile_id: profile.id }, "order", 200),
    ]).then(([visits, clicks, links]) => setData({ visits, clicks, links })).catch(() => setFailed(true));
  }, [profile.id]);
  const rows = useMemo(() => {
    if (!data) return [];
    const totals = data.clicks.reduce((acc, click) => ({ ...acc, [click.link_id]: (acc[click.link_id] || 0) + 1 }), {});
    return data.links.map((link) => ({ id: link.id, label: link.label, clicks: totals[link.id] || 0 })).sort((a, b) => b.clicks - a.clicks);
  }, [data]);
  if (failed) return <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-rose-200">Analytics could not be loaded. Please refresh and try again.</div>;
  if (!data) return <div className="h-48 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-fuchsia-400" /></div>;
  return <div className="space-y-5">
    <div><h2 className="text-2xl font-black">Profile analytics</h2><p className="text-white/55 mt-1">See profile visits and which links get the most clicks.</p></div>
    <AnalyticsMetrics visits={data.visits.length} clicks={data.clicks.length} topLink={rows.find((row) => row.clicks > 0)?.label} />
    <PerformanceChart visits={data.visits} clicks={data.clicks} links={data.links} />
    <TopLinks rows={rows} />
  </div>;
}