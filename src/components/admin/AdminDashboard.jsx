import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";

// Live pricing: one paid tier, Premium at $10/month.
const TIER_PRICE = { premium: 10 };

export default function AdminDashboard() {
  const [kpis, setKpis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const startToday = new Date(); startToday.setHours(0, 0, 0, 0);
        const start7d = new Date(Date.now() - 7 * 864e5);
        const [
          stats, cardOrders, leads, profileViews, nfcTaps, nfcCards,
          pendingVerifications, openTickets, openReports,
          newToday, new7d,
        ] = await Promise.all([
          base44.functions.invoke("adminUserManagement", { action: "stats" }).then(r => r.data).catch(() => null),
          base44.entities.CardOrder.count({}).catch(() => 0),
          base44.entities.ContactLead.count({}).catch(() => 0),
          base44.entities.ProfileVisit.count({}).catch(() => 0),
          base44.entities.CardTap.count({}).catch(() => 0),
          base44.entities.NfcCard.count({}).catch(() => 0),
          base44.entities.VerificationRequest.count({ status: "pending" }).catch(() => 0),
          base44.entities.SupportTicket.count({ status: "open" }).catch(() => 0),
          base44.entities.ModerationReport.count({ status: "open" }).catch(() => 0),
          base44.entities.BaddieProfile.count({ created_date: { $gte: startToday.toISOString() } }).catch(() => 0),
          base44.entities.BaddieProfile.count({ created_date: { $gte: start7d.toISOString() } }).catch(() => 0),
        ]);
        const perTier = stats?.per_tier || {};
        const mrr = Object.entries(perTier).reduce((s, [t, n]) => s + (TIER_PRICE[t] || 0) * (n || 0), 0);
        setKpis({
          totalUsers: stats?.total ?? 0, active: stats?.active ?? 0, suspended: stats?.suspended ?? 0,
          newToday, new7d, perTier, mrr,
          cardOrders, leads, profileViews, nfcTaps, nfcCards,
          pendingVerifications, openTickets, openReports,
        });
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="grid place-items-center py-20"><Loader2 className="w-7 h-7 animate-spin text-fuchsia-400" /></div>;
  if (!kpis) return <p className="text-white/50 text-sm">Couldn't load dashboard metrics.</p>;

  const cards = [
    { label: "Total users", value: kpis.totalUsers, sub: `${kpis.active} active · ${kpis.suspended} suspended` },
    { label: "New profiles today", value: kpis.newToday, sub: `${kpis.new7d} in last 7 days` },
    { label: "MRR (approx)", value: `$${kpis.mrr.toFixed(2)}`, sub: `Premium ${kpis.perTier.premium || 0} · Free ${kpis.perTier.free || 0}` },
    { label: "BaddieCard orders", value: kpis.cardOrders, sub: `${kpis.nfcCards} cards in registry` },
    { label: "Leads captured", value: kpis.leads, sub: "creator contact forms" },
    { label: "Profile views", value: kpis.profileViews, sub: "all-time" },
    { label: "NFC taps / scans", value: kpis.nfcTaps, sub: "all-time" },
    { label: "Open work", value: kpis.pendingVerifications + kpis.openTickets + kpis.openReports, sub: `${kpis.pendingVerifications} verify · ${kpis.openTickets} tickets · ${kpis.openReports} reports` },
  ];

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {cards.map((c) => (
          <div key={c.label} className="p-4 rounded-xl border border-white/10 bg-white/5">
            <p className="text-2xl font-black">{c.value}</p>
            <p className="text-[10px] uppercase tracking-wider text-white/50 mt-1">{c.label}</p>
            <p className="text-[10px] text-white/40 mt-1">{c.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}