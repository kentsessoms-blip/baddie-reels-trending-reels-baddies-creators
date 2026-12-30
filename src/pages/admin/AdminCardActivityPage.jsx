import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Loader2, Search, Nfc, QrCode, TrendingUp, IdCard } from "lucide-react";

// Per-card activity, ranked. Counts come from the CardTap records (one row per
// tap or scan), so the split between an NFC tap and a QR scan is real, and the
// member column shows whose card is being used the most.
const asArray = (res) => (Array.isArray(res) ? res : res?.items || []);

const Stat = ({ icon: Icon, label, value, sub }) => (
  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4 text-fuchsia-400" />
      <p className="text-[10px] uppercase tracking-wider text-white/50">{label}</p>
    </div>
    <p className="mt-1 text-2xl font-black">{value}</p>
    {sub && <p className="text-[10px] text-white/40 mt-1">{sub}</p>}
  </div>
);

export default function AdminCardActivityPage() {
  const [data, setData] = useState(null);
  const [term, setTerm] = useState("");

  useEffect(() => {
    (async () => {
      const [cardsRes, totals, nfcRes, qrRes] = await Promise.all([
        base44.entities.NfcCard.filter({}, { sort: "-tap_count", limit: 500 }),
        base44.entities.CardTap.aggregate({ groupBy: "card_id" }).catch(() => ({ rows: [] })),
        base44.entities.CardTap.aggregate({ query: { source: "nfc" }, groupBy: "card_id" }).catch(() => ({ rows: [] })),
        base44.entities.CardTap.aggregate({ query: { source: "qr" }, groupBy: "card_id" }).catch(() => ({ rows: [] })),
      ]);

      const cards = asArray(cardsRes);
      const byCard = (rows) => new Map((rows || []).map((r) => [r.card_id, r.count || 0]));
      const totalMap = byCard(totals.rows);
      const nfcMap = byCard(nfcRes.rows);
      const qrMap = byCard(qrRes.rows);
      const splitAvailable = totalMap.size > 0;

      const ownerIds = [...new Set(cards.map((c) => c.owner_id).filter(Boolean))];
      const profiles = ownerIds.length
        ? asArray(await base44.entities.BaddieProfile.filter({ created_by_id: { $in: ownerIds } }, { limit: 500 }).catch(() => []))
        : [];
      const profileByOwner = new Map(profiles.map((p) => [p.created_by_id, p]));

      const rows = cards
        .map((card) => {
          const total = totalMap.get(card.id) || card.tap_count || 0;
          const profile = profileByOwner.get(card.owner_id);
          return {
            card_code: card.card_code,
            batch_type: card.batch_type || "paid",
            username: profile?.username || card.assigned_username || "",
            member_name: profile?.display_name || "",
            nfc: nfcMap.get(card.id) || 0,
            qr: qrMap.get(card.id) || 0,
            total,
            last_tapped: card.last_tapped || "",
          };
        })
        .filter((row) => row.total > 0)
        .sort((a, b) => b.total - a.total);

      setData({ rows, splitAvailable });
    })();
  }, []);

  const shown = useMemo(() => {
    if (!data) return [];
    const needle = term.trim().toLowerCase();
    if (!needle) return data.rows;
    return data.rows.filter((r) => [r.card_code, r.username, r.member_name].filter(Boolean).join(" ").toLowerCase().includes(needle));
  }, [data, term]);

  if (!data) return <div className="grid place-items-center py-16"><Loader2 className="h-6 w-6 animate-spin text-fuchsia-400" /></div>;

  const totals = data.rows.reduce((acc, r) => ({ taps: acc.taps + r.nfc, scans: acc.scans + r.qr, all: acc.all + r.total }), { taps: 0, scans: 0, all: 0 });
  const top = data.rows[0];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Card Activity</h1>
        <p className="text-sm text-white/50 mt-1">Every tap and scan, counted per card and ranked by use.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat icon={TrendingUp} label="Total opens" value={totals.all} sub="taps and scans" />
        <Stat icon={Nfc} label="NFC taps" value={totals.taps} />
        <Stat icon={QrCode} label="QR scans" value={totals.scans} />
        <Stat icon={IdCard} label="Most active" value={top ? top.total : 0} sub={top ? (top.username ? `@${top.username}` : top.card_code) : "No activity yet"} />
      </div>

      {!data.splitAvailable && data.rows.length > 0 && (
        <p className="text-[11px] text-amber-200/70">
          The tap history could not be read, so these totals come from each card's running counter and the tap/scan split is unavailable.
        </p>
      )}

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
        <Input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Card code or handle"
          className="pl-9 bg-white/5 border-white/10" />
      </div>

      {shown.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-10 text-center text-sm text-white/40">
          {data.rows.length === 0 ? "No card has been tapped or scanned yet." : "No card matches that search."}
        </p>
      ) : (
        <div className="rounded-2xl border border-white/10 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-white/50 text-xs uppercase">
              <tr>
                <th className="text-left px-4 py-3">#</th>
                <th className="text-left px-4 py-3">Card</th>
                <th className="text-left px-4 py-3">Member</th>
                <th className="text-right px-4 py-3">NFC taps</th>
                <th className="text-right px-4 py-3">QR scans</th>
                <th className="text-right px-4 py-3">Total</th>
                <th className="text-left px-4 py-3">Last used</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {shown.map((row, index) => (
                <tr key={row.card_code} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-2.5 text-xs text-white/30">{index + 1}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-fuchsia-300">{row.card_code}</td>
                  <td className="px-4 py-2.5">
                    {row.username ? <p className="font-medium">@{row.username}</p> : <p className="text-white/30">Unassigned</p>}
                    {row.member_name && <p className="text-[11px] text-white/40">{row.member_name}</p>}
                  </td>
                  <td className="px-4 py-2.5 text-right">{data.splitAvailable ? row.nfc : "—"}</td>
                  <td className="px-4 py-2.5 text-right">{data.splitAvailable ? row.qr : "—"}</td>
                  <td className="px-4 py-2.5 text-right font-semibold">{row.total}</td>
                  <td className="px-4 py-2.5 text-xs text-white/40">
                    {row.last_tapped ? new Date(row.last_tapped).toLocaleString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}