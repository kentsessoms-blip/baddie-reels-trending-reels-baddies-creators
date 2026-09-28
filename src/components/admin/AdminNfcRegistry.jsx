import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Loader2, Search } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

const STATUSES = ["pending", "active", "disabled", "lost", "replaced"];

export default function AdminNfcRegistry() {
  const [items, setItems] = useState(null);
  const [q, setQ] = useState("");

  const load = () => {
    setItems(null);
    base44.entities.NfcCard.filter({}, "-created_date", 200)
      .then((r) => setItems(r.items || []))
      .catch(() => setItems([]));
  };
  useEffect(load, []);

  const setStatus = async (c, status) => {
    try { await base44.entities.NfcCard.update(c.id, { status }); toast({ title: "Card updated" }); load(); }
    catch (e) { toast({ title: "Failed", variant: "destructive" }); }
  };

  const filtered = (items || []).filter((c) => {
    const s = q.toLowerCase();
    return !s || c.card_code?.toLowerCase().includes(s) || c.assigned_username?.toLowerCase().includes(s) || c.nickname?.toLowerCase().includes(s);
  });

  return (
    <div>
      <div className="relative max-w-sm mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search card code, username, nickname" className="pl-9 bg-white/5 border-white/10" />
      </div>
      {items === null ? <Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /> : (
        <div className="rounded-2xl border border-white/10 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-white/50 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Card code</th>
                <th className="text-left px-4 py-3 font-medium">Assigned</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Taps</th>
                <th className="text-left px-4 py-3 font-medium">Last tapped</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3 font-mono text-xs text-fuchsia-400">/t/{c.card_code}</td>
                  <td className="px-4 py-3">{c.assigned_username ? `@${c.assigned_username}` : c.nickname || "—"}</td>
                  <td className="px-4 py-3">
                    <select value={c.status} onChange={(e) => setStatus(c, e.target.value)} className="bg-white/5 border border-white/10 rounded px-2 py-1 text-xs">
                      {STATUSES.map((s) => <option key={s} value={s} className="bg-[#1a1a24]">{s}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">{c.tap_count || 0}</td>
                  <td className="px-4 py-3 text-xs text-white/50">{c.last_tapped ? new Date(c.last_tapped).toLocaleDateString() : "—"}</td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-white/40">No cards found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}