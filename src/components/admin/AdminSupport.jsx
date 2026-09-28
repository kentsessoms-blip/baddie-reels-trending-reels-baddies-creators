import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { Textarea } from "@/components/ui/textarea";

const STATUSES = ["open", "pending", "resolved"];

export default function AdminSupport() {
  const [items, setItems] = useState(null);
  const [filter, setFilter] = useState("open");
  const [reply, setReply] = useState({});

  const load = () => {
    setItems(null);
    base44.entities.SupportTicket.filter({ status: filter }, "-created_date", 100)
      .then((r) => setItems(r.items || []))
      .catch(() => setItems([]));
  };
  useEffect(load, [filter]);

  const setStatus = async (t, status) => {
    try { await base44.entities.SupportTicket.update(t.id, { status }); toast({ title: "Status updated" }); load(); }
    catch (e) { toast({ title: "Failed", variant: "destructive" }); }
  };
  const saveReply = async (t) => {
    try { await base44.entities.SupportTicket.update(t.id, { admin_reply: reply[t.id] || "", status: "pending" }); toast({ title: "Reply saved" }); load(); }
    catch (e) { toast({ title: "Failed", variant: "destructive" }); }
  };

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {STATUSES.map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize ${filter === s ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>{s}</button>
        ))}
      </div>
      {items === null ? <Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /> : items.length === 0 ? (
        <p className="text-white/40 text-sm py-8 text-center">No {filter} tickets.</p>
      ) : (
        <div className="space-y-3">
          {items.map((t) => (
            <div key={t.id} className="p-4 rounded-xl border border-white/10 bg-white/5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{t.subject}</p>
                  <p className="text-xs text-white/40">{t.user_name || t.user_email} · {new Date(t.created_date).toLocaleString()}</p>
                  <p className="text-sm text-white/70 mt-2 whitespace-pre-wrap">{t.message}</p>
                  {t.admin_reply && <p className="text-xs text-white/50 mt-2 border-l-2 border-fuchsia-500/40 pl-2">Admin: {t.admin_reply}</p>}
                </div>
                <select value={t.status} onChange={(e) => setStatus(t, e.target.value)}
                  className="bg-white/5 border border-white/10 rounded px-2 py-1 text-xs">
                  {STATUSES.map((s) => <option key={s} value={s} className="bg-[#1a1a24]">{s}</option>)}
                </select>
              </div>
              <div className="mt-3 flex gap-2">
                <Textarea value={reply[t.id] || ""} onChange={(e) => setReply({ ...reply, [t.id]: e.target.value })}
                  placeholder="Internal reply / note…" className="bg-white/5 border-white/10 text-sm min-h-[44px]" />
                <button onClick={() => saveReply(t)} className="self-start px-3 py-2 rounded-lg text-xs font-semibold bg-fuchsia-500 text-white">Save</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}