import React from "react";

export default function PlatformClicks({ rows }) {
  const max = Math.max(...rows.map((row) => row.clicks), 1);
  return <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
    <h3 className="text-lg font-bold">Clicks by platform</h3>
    <p className="mt-1 text-sm text-white/50">Where your audience goes after visiting your profile.</p>
    <div className="mt-5 space-y-3">
      {rows.map((row) => <div key={row.key} className="grid grid-cols-[90px_1fr_40px] items-center gap-3 text-sm">
        <span className="font-medium truncate">{row.label}</span>
        <div className="h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500" style={{ width: `${(row.clicks / max) * 100}%` }} /></div>
        <span className="text-right font-bold text-fuchsia-300">{row.clicks}</span>
      </div>)}
    </div>
  </section>;
}