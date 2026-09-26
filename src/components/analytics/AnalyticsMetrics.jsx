import React from "react";

export default function AnalyticsMetrics({ metrics }) {
  return <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
    {metrics.map(({ label, value, icon: Icon }) => <div key={label} className="rounded-2xl border border-white/10 bg-white/5 p-5 min-w-0">
      <Icon className="w-5 h-5 text-fuchsia-400" />
      <p className="mt-4 text-sm text-white/55">{label}</p>
      <p className="mt-1 text-2xl font-black truncate">{value}</p>
    </div>)}
  </div>;
}