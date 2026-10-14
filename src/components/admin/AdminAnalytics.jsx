import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

// The only tiers that exist now: Free and Premium.
const TIER_COLORS = { free: "#6b7280", premium: "#f472b6" };

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  useEffect(() => {
    (async () => {
      try {
        const [signups, tierAgg, topProfiles, sources] = await Promise.all([
          base44.entities.BaddieProfile.aggregate({ dateBucket: { field: "created_date", unit: "day" }, limit: 30 }).catch(() => ({ rows: [] })),
          base44.entities.BaddieProfile.aggregate({ groupBy: "subscription_plan" }).catch(() => ({ rows: [] })),
          base44.entities.ProfileVisit.aggregate({ groupBy: "profile_id", limit: 10, sort: "-count" }).catch(() => ({ rows: [] })),
          base44.entities.ProfileVisit.aggregate({ groupBy: "referrer", limit: 10 }).catch(() => ({ rows: [] })),
        ]);
        setData({
          signups: (signups.rows || []).map((r) => ({ date: r.created_date?.slice(5, 10) || r._id, count: r.count })),
          tiers: (tierAgg.rows || []).map((r) => ({ name: r.subscription_plan || "free", value: r.count })),
          topProfiles: (topProfiles.rows || []).map((r) => ({ id: r.profile_id, views: r.count })),
          sources: (sources.rows || []).map((r) => ({ name: r.referrer || "direct", value: r.count })),
        });
      } catch (e) {}
    })();
  }, []);

  if (!data) return <Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" />;

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl border border-white/10 bg-white/5">
        <h3 className="text-sm font-semibold mb-3">Signups (last 30 days)</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data.signups}>
            <XAxis dataKey="date" tick={{ fill: "#9ca3af", fontSize: 10 }} />
            <YAxis tick={{ fill: "#9ca3af", fontSize: 10 }} allowDecimals={false} />
            <Tooltip contentStyle={{ background: "#13131a", border: "1px solid #ffffff20", borderRadius: 8 }} />
            <Bar dataKey="count" fill="#f472b6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl border border-white/10 bg-white/5">
          <h3 className="text-sm font-semibold mb-3">Tier distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={data.tiers} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={(e) => `${e.name}: ${e.value}`}>
                {data.tiers.map((t, i) => <Cell key={i} fill={TIER_COLORS[t.name] || "#888"} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#13131a", border: "1px solid #ffffff20", borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="p-4 rounded-xl border border-white/10 bg-white/5">
          <h3 className="text-sm font-semibold mb-3">Traffic sources</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.sources} layout="vertical">
              <XAxis type="number" tick={{ fill: "#9ca3af", fontSize: 10 }} allowDecimals={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: "#9ca3af", fontSize: 10 }} width={80} />
              <Tooltip contentStyle={{ background: "#13131a", border: "1px solid #ffffff20", borderRadius: 8 }} />
              <Bar dataKey="value" fill="#a78bfa" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="p-4 rounded-xl border border-white/10 bg-white/5">
        <h3 className="text-sm font-semibold mb-3">Top viewed profiles</h3>
        <ol className="space-y-1 text-sm">
          {data.topProfiles.map((p, i) => (
            <li key={p.id} className="flex justify-between border-b border-white/5 py-1.5">
              <span className="text-white/70">{i + 1}. <span className="font-mono text-xs">{p.id?.slice(0, 8)}</span></span>
              <span className="text-fuchsia-300">{p.views} views</span>
            </li>
          ))}
          {data.topProfiles.length === 0 && <li className="text-white/40">No profile views yet.</li>}
        </ol>
      </div>
    </div>
  );
}