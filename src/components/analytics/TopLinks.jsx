import React from "react";
import { ExternalLink } from "lucide-react";

export default function TopLinks({ rows }) {
  const max = Math.max(...rows.map((row) => row.clicks), 1);
  return <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
    <div className="mb-5"><h3 className="font-bold text-lg">Top-performing links</h3><p className="text-sm text-white/50 mt-1">See what gets the most attention and optimize your page order.</p></div>
    {!rows.length ? <p className="py-10 text-center text-white/45">Add links to start measuring attention.</p> : <div className="space-y-4">
      {rows.map((row, index) => <div key={row.id}>
        <div className="flex items-center gap-3 text-sm">
          <span className="w-6 text-white/35 font-bold">{index + 1}</span>
          <span className="flex-1 truncate font-medium">{row.label}</span>
          <span className="text-fuchsia-300 font-bold">{row.clicks}</span>
          <ExternalLink className="w-3.5 h-3.5 text-white/30" />
        </div>
        <div className="ml-9 mt-2 h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500" style={{ width: `${(row.clicks / max) * 100}%` }} /></div>
      </div>)}
    </div>}
  </section>;
}