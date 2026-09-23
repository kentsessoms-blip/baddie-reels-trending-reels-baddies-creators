import React, { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Eye } from "lucide-react";

export default function PerformanceChart({ visits, clicks, links }) {
  const since = useMemo(() => Date.now() - 30 * 24 * 60 * 60 * 1000, []);
  const recentVisits = visits.filter((visit) => new Date(visit.created_date).getTime() >= since);
  const recentClicks = clicks.filter((click) => new Date(click.created_date).getTime() >= since);
  const chartData = links.map((link) => ({
    name: link.label,
    clicks: recentClicks.filter((click) => click.link_id === link.id).length,
  })).filter((item) => item.clicks > 0);

  return <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
    <div className="flex items-start justify-between gap-4"><div><h3 className="text-lg font-bold">Last 30 days</h3><p className="mt-1 text-sm text-white/50">Profile visits and clicks by link.</p></div><div className="flex items-center gap-2 rounded-xl bg-fuchsia-500/10 px-3 py-2 text-fuchsia-200"><Eye className="w-4 h-4" /><span className="text-sm font-bold">{recentVisits.length} visits</span></div></div>
    {chartData.length ? <div className="mt-6 h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 8 }}><CartesianGrid stroke="#ffffff18" vertical={false} /><XAxis dataKey="name" tick={{ fill: "#ffffff80", fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fill: "#ffffff66", fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip cursor={{ fill: "#ffffff08" }} contentStyle={{ background: "#17131a", border: "1px solid #ffffff20", borderRadius: "12px" }} labelStyle={{ color: "#fff" }} /><Bar dataKey="clicks" name="Clicks" fill="#ec4899" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div> : <p className="py-16 text-center text-sm text-white/45">Link clicks from the last 30 days will appear here.</p>}
  </section>;
}