import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";

// Live console tiles. Every number comes from adminConsoleStats, which verifies
// the admin role server-side and counts stored records — never placeholders.
const money = (cents) => `$${(Number(cents || 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.functions.invoke("adminConsoleStats", {})
      .then(({ data }) => setStats(data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="grid place-items-center py-16"><Loader2 className="h-6 w-6 animate-spin text-fuchsia-400" /></div>;
  if (!stats) return <p className="text-sm text-white/50">Couldn't load live metrics.</p>;

  const planSplit = stats.revenue?.by_plan || [];
  const tiles = [
    { label: "Total users", value: stats.users.total, sub: `${stats.users.active} active · ${stats.users.suspended} suspended` },
    { label: "New profiles", value: stats.profiles.new_today, sub: `${stats.profiles.new_7d} in the last 7 days` },
    { label: "MRR", value: money(stats.revenue.mrr_cents), sub: planSplit.length ? planSplit.map((p) => `${p.plan} ${money(p.mrr_cents)}`).join(" · ") : "No paid plans yet" },
    { label: "Card orders", value: stats.commerce.card_orders, sub: `${stats.commerce.cards_claimed} of ${stats.commerce.cards_in_registry} cards claimed` },
    { label: "Cards in registry", value: stats.commerce.cards_in_registry, sub: `${stats.commerce.cards_claimed} claimed` },
    { label: "Leads captured", value: stats.growth.leads, sub: "creator contact forms" },
    { label: "Profile views", value: stats.growth.profile_views, sub: "all-time" },
    { label: "NFC taps & scans", value: stats.growth.nfc_taps, sub: "all-time" },
    { label: "Open work", value: stats.open_work.total, sub: `${stats.open_work.verifications} verifications · ${stats.open_work.tickets} tickets · ${stats.open_work.reports} reports` },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-3">
      {tiles.map((tile) => (
        <div key={tile.label} className="p-4 rounded-xl border border-white/10 bg-white/[0.03]">
          <p className="text-[10px] uppercase tracking-wider text-white/50">{tile.label}</p>
          <p className="text-2xl font-black mt-1">{tile.value}</p>
          <p className="text-[10px] text-white/40 mt-1">{tile.sub}</p>
        </div>
      ))}
      {planSplit.length > 0 && (
        <div className="p-4 rounded-xl border border-white/10 bg-white/[0.03] col-span-2 sm:col-span-3">
          <p className="text-[10px] uppercase tracking-wider text-white/50 mb-2">MRR by plan</p>
          <div className="flex flex-wrap gap-3">
            {planSplit.map((row) => (
              <span key={row.plan} className="rounded-lg border border-fuchsia-500/30 bg-fuchsia-500/10 px-3 py-1.5 text-xs text-fuchsia-200">
                {row.plan} · {row.subscribers} subscriber{row.subscribers === 1 ? "" : "s"} · {money(row.mrr_cents)}/mo
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}