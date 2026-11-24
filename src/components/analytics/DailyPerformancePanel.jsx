import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Eye, Loader2, MousePointerClick } from "lucide-react";
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const fmt = (n) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n || 0);

// Daily performance: link clicks and Baddie Reel views side by side.
//
// Clicks are the LinkClick rows already counted for the selected range; daily
// video views come from the same server aggregate the Video Growth tab uses, so
// both numbers are the app's own counts rather than a local re-estimate.
export default function DailyPerformancePanel({ series, days }) {
  const [vibe, setVibe] = useState(null);

  useEffect(() => {
    if (!days) return;
    let cancelled = false;
    setVibe(null);
    base44.functions.invoke("getVibesGrowth", { days })
      .then((res) => { if (!cancelled) setVibe(res.data || { error: true }); })
      .catch(() => { if (!cancelled) setVibe({ error: true }); });
    return () => { cancelled = true; };
  }, [days]);

  const rows = useMemo(() => {
    const viewsByDate = new Map((vibe?.series || []).map((point) => [point.date, point.views || 0]));
    return (series || []).map((point) => ({ label: point.label, clicks: point.clicks || 0, views: days ? viewsByDate.get(point.date) || 0 : 0 }));
  }, [series, vibe, days]);

  const totals = rows.reduce((acc, row) => ({ clicks: acc.clicks + row.clicks, views: acc.views + row.views }), { clicks: 0, views: 0 });

  if (!days) {
    return <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
      <h3 className="text-lg font-bold">Daily performance</h3>
      <p className="mt-1 text-sm text-white/50">Link clicks and Baddie Reel views, day by day.</p>
      <p className="mt-5 text-3xl font-bold">{fmt(totals.clicks)}</p>
      <p className="mt-1 text-xs text-white/50">Link clicks, lifetime</p>
      <p className="mt-4 text-sm text-white/50">Choose 7, 30 or 90 days above for the day-by-day breakdown. Lifetime video views are in the Baddie Reels panel above.</p>
    </section>;
  }

  if (!vibe) {
    return <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
      <h3 className="text-lg font-bold">Daily performance</h3>
      <p className="mt-1 text-sm text-white/50">Link clicks and Baddie Reel views for the last {days} days.</p>
      <div className="grid h-40 place-items-center"><Loader2 className="h-6 w-6 animate-spin text-fuchsia-400" /></div>
    </section>;
  }

  const viewsFailed = !!vibe.error;
  const hasData = rows.some((row) => row.clicks || row.views);
  const tiles = [
    { label: "Link clicks", value: fmt(totals.clicks), hint: `Link clicks in the last ${days} days`, icon: MousePointerClick },
    { label: "Vibe views", value: viewsFailed ? "—" : fmt(totals.views), hint: viewsFailed ? "Unavailable right now" : `Vibe views in the last ${days} days`, icon: Eye },
  ];

  return <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
    <h3 className="text-lg font-bold">Daily performance</h3>
    <p className="mt-1 text-sm text-white/50">Link clicks and Baddie Reel views for the last {days} days.</p>
    <div className="mt-5 grid gap-3 sm:grid-cols-2">
      {tiles.map(({ label, value, hint, icon: Icon }) => <div key={label} className="rounded-xl border border-white/10 bg-black/20 p-4">
        <div className="flex items-center gap-2 text-white/50"><Icon className="h-4 w-4" /><span className="text-xs font-semibold uppercase tracking-wider">{label}</span></div>
        <p className="mt-3 text-2xl font-bold text-white">{value}</p>
        <p className="mt-1 text-xs text-white/40">{hint}</p>
      </div>)}
    </div>
    {hasData ? <div className="mt-6 h-64">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={rows} margin={{ top: 8, right: 8, left: -20, bottom: 8 }}>
          <CartesianGrid stroke="#ffffff18" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: "#ffffff80", fontSize: 11 }} axisLine={false} tickLine={false} minTickGap={20} />
          <YAxis allowDecimals={false} tick={{ fill: "#ffffff66", fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ background: "#17131a", border: "1px solid #ffffff20", borderRadius: "12px" }} labelStyle={{ color: "#fff" }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="clicks" name="Link clicks" fill="#22d3ee" radius={[4, 4, 0, 0]} maxBarSize={22} />
          {!viewsFailed && <Line type="monotone" dataKey="views" name="Vibe views" stroke="#ec4899" strokeWidth={2} dot={false} />}
        </ComposedChart>
      </ResponsiveContainer>
    </div> : <p className="py-12 text-center text-sm text-white/45">No link clicks or video views in this period yet.</p>}
    <p className="mt-3 text-xs text-white/40">{viewsFailed ? "Vibe views couldn't load just now — your link clicks are shown." : "Vibe views count each viewer once per video."}</p>
  </section>;
}