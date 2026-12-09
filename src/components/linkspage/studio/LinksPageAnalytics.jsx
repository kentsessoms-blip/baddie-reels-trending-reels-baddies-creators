import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Eye, MousePointerClick, Bookmark } from "lucide-react";

// Real counts only. Nothing here is estimated, and nothing personal is shown.
export default function LinksPageAnalytics() {
  const [days, setDays] = useState(7);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    base44.functions.invoke("getLinksPageAnalytics", { days })
      .then((res) => { if (!cancelled) setData(res.data || null); })
      .catch(() => { if (!cancelled) setData(null); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [days]);

  const stats = [
    { key: "views", label: "Page views", icon: Eye, value: data?.views },
    { key: "taps", label: "Link taps", icon: MousePointerClick, value: data?.taps },
    { key: "saves", label: "Contact saves", icon: Bookmark, value: data?.contact_saves },
  ];

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-white">Performance</h2>
        <div className="flex gap-1">
          {[7, 30].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setDays(value)}
              className={`rounded-full px-3 py-1 text-xs font-semibold ${days === value ? "bg-fuchsia-500 text-white" : "bg-white/10 text-white/60"}`}
            >
              {value}d
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {stats.map((stat) => (
          <div key={stat.key} className="rounded-xl border border-white/10 bg-black/20 p-3">
            <stat.icon size={14} className="text-fuchsia-400" aria-hidden="true" />
            <p className="mt-2 text-xl font-extrabold text-white">{loading ? "…" : (stat.value ?? 0)}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/40">{stat.label}</p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.16em] text-white/40">Top links</p>
      {loading ? (
        <p className="mt-2 text-xs text-white/40">Loading…</p>
      ) : data?.top_links?.length ? (
        <ul className="mt-2 space-y-1.5">
          {data.top_links.map((row) => (
            <li key={row.label} className="flex items-center justify-between text-xs text-white/70">
              <span className="truncate">{row.label}</span>
              <span className="font-bold text-white">{row.count}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-xs text-white/40">No taps in this period yet.</p>
      )}
    </section>
  );
}