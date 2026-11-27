import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, Loader2, Nfc, QrCode, Users } from "lucide-react";

export default function DigitalTapAdmin() {
  const [data, setData] = useState({ loading: true, cards: [], taps: [], profiles: [] });
  const [search, setSearch] = useState("");
  useEffect(() => { (async () => { const [cards, taps, profiles] = await Promise.all([base44.entities.NfcCard.filter({ design: "digital-phone" }), base44.entities.CardTap.list("-created_date", 500), base44.entities.BaddieProfile.list("-created_date", 500)]); setData({ loading: false, cards, taps, profiles }); })(); }, []);
  const rows = useMemo(() => data.cards.map(card => { const profile = data.profiles.find(p => p.id === card.assigned_profile_id); const events = data.taps.filter(t => t.card_id === card.id); return { card, profile, qr: events.filter(e => e.source === "qr").length, activations: events.filter(e => e.referrer === "digital_tap_activation").length, scans: events.filter(e => e.source === "nfc" && e.referrer !== "digital_tap_activation").length }; }).filter(r => !search || r.profile?.display_name?.toLowerCase().includes(search.toLowerCase()) || r.profile?.username?.toLowerCase().includes(search.toLowerCase())), [data, search]);
  const exportCsv = () => { const csv = [["Member","Handle","Code","QR events","Phone Tap activations","Tap scans"], ...rows.map(r => [r.profile?.display_name || "", r.profile?.username || "", r.card.card_code, r.qr, r.activations, r.scans])].map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "digital-tap-activity.csv"; a.click(); };
  if (data.loading) return <div className="p-10 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>;
  const qrTotal = rows.reduce((n, r) => n + r.qr, 0), activationTotal = rows.reduce((n, r) => n + r.activations, 0);
  return <div className="space-y-5">
    <div className="grid grid-cols-3 gap-3">{[[Users, "Activated members", rows.length], [QrCode, "QR events", qrTotal], [Nfc, "Phone Tap activations", activationTotal]].map(([Icon, label, value]) => <div key={label} className="p-4 rounded-xl bg-white/5 border border-white/10"><Icon className="w-4 h-4 text-fuchsia-400" /><p className="text-2xl font-black mt-2">{value}</p><p className="text-[10px] text-white/40 uppercase tracking-wider">{label}</p></div>)}</div>
    <div className="flex gap-3"><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Filter by member" className="max-w-sm bg-white/5 border-white/10" /><Button onClick={exportCsv} variant="outline" className="ml-auto bg-transparent border-white/15 text-white"><Download className="w-4 h-4 mr-2" />Export</Button></div>

    {/* Table from md up; stacked labeled cards on phones. */}
    <div className="hidden rounded-2xl border border-white/10 overflow-x-auto md:block"><table className="w-full text-sm"><thead className="bg-white/5 text-white/40 text-xs"><tr>{["Member","Tap URL","QR events","Activations","Tap scans"].map(h => <th key={h} className="text-left px-4 py-3">{h}</th>)}</tr></thead><tbody className="divide-y divide-white/5">{rows.map(r => <tr key={r.card.id}><td className="px-4 py-3"><p>{r.profile?.display_name || "Member"}</p><p className="text-xs text-fuchsia-400">@{r.profile?.username}</p></td><td className="px-4 py-3 font-mono text-xs text-white/50">/t/{r.card.card_code}</td><td className="px-4 py-3">{r.qr}</td><td className="px-4 py-3">{r.activations}</td><td className="px-4 py-3">{r.scans}</td></tr>)}</tbody></table></div>

    <div className="space-y-3 md:hidden">
      {rows.map(r => <div key={r.card.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
        <p className="font-medium">{r.profile?.display_name || "Member"}</p>
        <p className="text-sm text-fuchsia-400">@{r.profile?.username || "—"}</p>
        <p className="mt-1 font-mono text-xs text-white/50">/t/{r.card.card_code}</p>
        <dl className="mt-3 space-y-1.5 text-sm">
          <div className="flex justify-between gap-3"><dt className="text-white/45">QR events</dt><dd>{r.qr}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-white/45">Activations</dt><dd>{r.activations}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-white/45">Tap scans</dt><dd>{r.scans}</dd></div>
        </dl>
      </div>)}
      {rows.length === 0 && <p className="rounded-2xl border border-white/10 px-4 py-8 text-center text-sm text-white/50">No activated members match this filter.</p>}
    </div>
  </div>;
}