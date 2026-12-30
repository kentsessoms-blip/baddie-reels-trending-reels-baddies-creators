import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Loader2, Search, Printer } from "lucide-react";
import { LINKS_SITE } from "@/lib/canonical";
import CardDetailDialog from "@/components/admin/CardDetailDialog";

const SITE = LINKS_SITE.replace(/^https?:\/\//, "");

// Every card issued to a member, with the tap URL it prints. Printing itself
// lives on /admin/print-card so the PDF and the CSV come from one place.
export default function AdminCardsPage() {
  const [cards, setCards] = useState(null);
  const [term, setTerm] = useState("");
  const [onlyAssigned, setOnlyAssigned] = useState(true);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    base44.entities.NfcCard.filter({}, { sort: "-created_date", limit: 500 })
      .then((page) => setCards(page.items || []))
      .catch(() => setCards([]));
  }, []);

  const shown = useMemo(() => {
    const needle = term.trim().toLowerCase();
    return (cards || [])
      .filter((c) => (onlyAssigned ? Boolean(c.owner_id || c.assigned_username) : true))
      .filter((c) => !needle || [c.card_code, c.assigned_username, c.nickname].filter(Boolean).join(" ").toLowerCase().includes(needle));
  }, [cards, term, onlyAssigned]);

  if (cards === null) return <div className="grid place-items-center py-16"><Loader2 className="h-6 w-6 animate-spin text-fuchsia-400" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Cards</h1>
          <p className="text-sm text-white/50 mt-1">{shown.length} cards shown of {cards.length} in the registry.</p>
        </div>
        <Link to="/admin/print-card" className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-black hover:bg-white/90">
          <Printer className="h-4 w-4" /> Print cards
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative max-w-sm flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
          <Input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Card code or handle"
            className="pl-9 bg-white/5 border-white/10" />
        </div>
        <button onClick={() => setOnlyAssigned((v) => !v)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${onlyAssigned ? "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30" : "text-white/50 border-white/10"}`}>
          Assigned only
        </button>
      </div>

      <div className="rounded-2xl border border-white/10 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-white/5 text-white/50 text-xs uppercase">
            <tr>
              <th className="text-left px-4 py-3">Card</th>
              <th className="text-left px-4 py-3">Owner</th>
              <th className="text-left px-4 py-3">Type</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Tap URL</th>
              <th className="text-right px-4 py-3">Print</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {shown.map((card) => (
              <tr key={card.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-2.5">
                  <button onClick={() => setDetail(card)} className="font-mono text-xs text-fuchsia-300 hover:underline">
                    {card.card_code}
                  </button>
                </td>
                <td className="px-4 py-2.5">{card.assigned_username ? `@${card.assigned_username}` : <span className="text-white/30">Unassigned</span>}</td>
                <td className="px-4 py-2.5 text-xs text-white/50">{card.batch_type || "paid"}</td>
                <td className="px-4 py-2.5 text-xs text-white/50">{card.status}</td>
                <td className="px-4 py-2.5 text-[11px] text-white/40 break-all">{SITE}/{card.batch_type === "free" ? "d" : "t"}/{card.card_code}</td>
                <td className="px-4 py-2.5 text-right">
                  <Link to={`/admin/print-card?code=${encodeURIComponent(card.card_code)}`}
                    className="inline-flex items-center gap-1 text-xs text-fuchsia-300 hover:underline">
                    <Printer className="h-3.5 w-3.5" /> Print
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <CardDetailDialog card={detail} open={Boolean(detail)} onOpenChange={(v) => !v && setDetail(null)} />
    </div>
  );
}