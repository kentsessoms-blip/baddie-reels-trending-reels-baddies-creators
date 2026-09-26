import React from "react";
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function PerformanceChart({ series, title }) {
  const hasData = series.some((point) => point.views || point.clicks);
  return <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
    <h3 className="text-lg font-bold">{title}</h3>
    <p className="mt-1 text-sm text-white/50">Profile views and link clicks over time.</p>
    {hasData ? <div className="mt-6 h-64"><ResponsiveContainer width="100%" height="100%">
      <AreaChart data={series} margin={{ top: 8, right: 8, left: -20, bottom: 8 }}>
        <CartesianGrid stroke="#ffffff18" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: "#ffffff80", fontSize: 11 }} axisLine={false} tickLine={false} minTickGap={20} />
        <YAxis allowDecimals={false} tick={{ fill: "#ffffff66", fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ background: "#17131a", border: "1px solid #ffffff20", borderRadius: "12px" }} labelStyle={{ color: "#fff" }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Area type="monotone" dataKey="views" name="Views" stroke="#ec4899" fill="#ec489933" strokeWidth={2} />
        <Area type="monotone" dataKey="clicks" name="Clicks" stroke="#22d3ee" fill="#22d3ee22" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer></div> : <p className="py-16 text-center text-sm text-white/45">Activity for this period will appear here.</p>}
  </section>;
}