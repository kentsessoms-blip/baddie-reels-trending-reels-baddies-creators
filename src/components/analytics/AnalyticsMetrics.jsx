import React from "react";
import { MousePointerClick, Eye, TrendingUp } from "lucide-react";

export default function AnalyticsMetrics({ visits, clicks, topLink }) {
  const metrics = [
    { label: "Profile visits", value: visits, icon: Eye },
    { label: "Link clicks", value: clicks, icon: MousePointerClick },
    { label: "Top link", value: topLink || "—", icon: TrendingUp },
  ];
  return <div className="grid sm:grid-cols-3 gap-3">
    {metrics.map(({ label, value, icon: Icon }) => <div key={label} className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <Icon className="w-5 h-5 text-fuchsia-400" />
      <p className="mt-4 text-sm text-white/55">{label}</p>
      <p className="mt-1 text-2xl font-black truncate">{value}</p>
    </div>)}
  </div>;
}