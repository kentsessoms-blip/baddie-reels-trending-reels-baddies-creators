import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Eye, Heart, MessageCircle, Loader2 } from "lucide-react";

export default function VibesAnalyticsSummary() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    base44.functions.invoke("getVibesAnalytics", {}).then((res) => setStats(res.data)).catch(() => setStats({ error: true }));
  }, []);
  if (!stats) return <div className="grid place-items-center py-5"><Loader2 className="h-5 w-5 animate-spin text-fuchsia-400" /></div>;
  if (stats.error) return <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"><h3 className="text-lg font-bold text-white">Baddie Reels performance</h3><p className="mt-1 text-sm text-white/55">Your video analytics are unavailable right now.</p></section>;
  const hasActivity = (stats.views || 0) + (stats.likes || 0) + (stats.engagement || 0) > 0;
  const metrics = [
    { label: "Video views", value: stats.views, icon: Eye },
    { label: "Likes", value: stats.likes, icon: Heart },
    { label: "Engagement", value: stats.engagement, icon: MessageCircle },
  ];
  return <section className="rounded-2xl border border-fuchsia-500/20 bg-gradient-to-br from-fuchsia-500/10 to-pink-500/5 p-5">
    <h3 className="text-lg font-bold text-white">Baddie Reels performance</h3>
    <p className="mt-1 text-sm text-white/55">Lifetime activity across your videos.</p>
    {!hasActivity && <p className="mt-4 rounded-xl border border-white/10 bg-black/20 p-3 text-sm text-white/60">No video activity yet. Your totals will appear here once viewers start watching and engaging.</p>}
    <div className="mt-5 grid gap-3 sm:grid-cols-3">{metrics.map(({ label, value, icon: Icon }) => <div key={label} className="rounded-xl border border-white/10 bg-black/20 p-4">
      <Icon className="h-4 w-4 text-fuchsia-300" /><p className="mt-3 text-2xl font-bold text-white">{new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(value || 0)}</p><p className="mt-1 text-xs text-white/50">{label}</p>
    </div>)}</div>
  </section>;
}