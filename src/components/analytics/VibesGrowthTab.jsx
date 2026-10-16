import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Eye, Heart, Users, Loader2 } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const RANGES = [7, 30, 90];
const METRICS = [
  { key: "views", label: "Video views", icon: Eye, color: "#e879f9" },
  { key: "likes", label: "Likes", icon: Heart, color: "#fb7185" },
  { key: "followers", label: "Followers", icon: Users, color: "#38bdf8" },
];
const fmt = (n) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n || 0);

export default function VibesGrowthTab() {
  const [days, setDays] = useState(30);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["vibes-growth", days],
    queryFn: async () => (await base44.functions.invoke("getVibesGrowth", { days })).data,
    staleTime: 60000,
  });

  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-xl font-bold text-white">Video growth</h2>
        <p className="text-sm text-white/55">Views, likes and new followers over time.</p>
      </div>
      <div className="flex gap-2" role="group" aria-label="Date range">
        {RANGES.map((r) => <button key={r} type="button" onClick={() => setDays(r)} aria-pressed={days === r} className={`min-h-11 rounded-full px-4 text-sm font-medium ${days === r ? "border border-fuchsia-500/30 bg-fuchsia-500/20 text-white" : "text-white/50 hover:text-white"}`}>{r} days</button>)}
      </div>
    </div>
    {isPending && <div className="grid place-items-center py-16"><Loader2 className="h-6 w-6 animate-spin text-fuchsia-400" /></div>}
    {isError && <p role="alert" className="text-sm text-white/70">Growth stats couldn't load. <button type="button" onClick={() => refetch()} className="underline">Try again</button></p>}
    {data && !data.error && <>
      <div className="grid gap-3 sm:grid-cols-3">{METRICS.map(({ key, label, icon: Icon }) => {
        const gained = data.series.reduce((sum, d) => sum + d[key], 0);
        return <div key={key} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <Icon className="h-4 w-4 text-fuchsia-300" />
          <p className="mt-3 text-2xl font-bold text-white">{fmt(data.totals[key])}</p>
          <p className="text-xs text-white/50">{label} total</p>
          <p className="mt-1 text-xs text-emerald-300">+{fmt(gained)} in last {days} days</p>
        </div>;
      })}</div>
      {METRICS.map(({ key, label, color }) => <section key={key} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
        <h3 className="mb-3 text-sm font-semibold text-white">{label} per day</h3>
        {data.series.every((d) => d[key] === 0) && <p className="mb-2 text-xs text-white/50">No {label.toLowerCase()} in this period yet.</p>}
        <div className="h-48 w-full" role="img" aria-label={`${label} per day over the last ${days} days`}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.series} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
              <CartesianGrid stroke="#ffffff14" vertical={false} />
              <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} stroke="#ffffff80" fontSize={11} minTickGap={24} />
              <YAxis allowDecimals={false} stroke="#ffffff80" fontSize={11} />
              <Tooltip contentStyle={{ background: "#14101a", border: "1px solid #ffffff22", borderRadius: 8, color: "#fff" }} />
              <Line type="monotone" dataKey={key} name={label} stroke={color} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>)}
    </>}
  </div>;
}