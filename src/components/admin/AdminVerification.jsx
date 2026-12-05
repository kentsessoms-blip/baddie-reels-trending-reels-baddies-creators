import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Check, X } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import AdminDirectVerify from "@/components/admin/AdminDirectVerify";

const TABS = ["pending", "approved", "denied"];

export default function AdminVerification() {
  const [tab, setTab] = useState("pending");
  const [items, setItems] = useState(null);
  const [busy, setBusy] = useState(null);

  const load = () => {
    setItems(null);
    base44.entities.VerificationRequest.filter({ status: tab }, "-created_date", 100)
      .then((r) => setItems(r.items || []))
      .catch(() => setItems([]));
  };
  useEffect(load, [tab]);

  const decide = (req, decision) => {
    const note = window.prompt(`Note for ${decision} (optional):`, "") || "";
    setBusy(req.id + decision);
    base44.functions.invoke("reviewVerification", { request_id: req.id, decision, note })
      .then(() => { toast({ title: `Verification ${decision}d` }); load(); })
      .catch((e) => toast({ title: e.response?.data?.error || "Failed", variant: "destructive" }))
      .finally(() => setBusy(null));
  };

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize ${tab === t ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30" : "text-white/50 hover:text-white"}`}>{t}</button>
        ))}
      </div>
      {items === null ? <Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /> : items.length === 0 ? (
        <p className="text-white/40 text-sm py-8 text-center">No {tab} verification requests.</p>
      ) : (
        <div className="space-y-3">
          {items.sort((a, b) => (b.tier === "vip" ? 1 : 0) - (a.tier === "vip" ? 1 : 0)).map((r) => (
            <div key={r.id} className="p-4 rounded-xl border border-white/10 bg-white/5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold flex items-center gap-2">
                    {r.display_name || r.username}
                    {r.tier === "vip" && <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">VIP PRIORITY</span>}
                  </p>
                  <p className="text-xs text-fuchsia-400">@{r.username}</p>
                  <p className="text-xs text-white/40 mt-1">{r.user_email}</p>
                  <p className="text-sm text-white/70 mt-2">{r.reason}</p>
                  {r.evidence_url && <a href={r.evidence_url} target="_blank" rel="noreferrer" className="text-xs text-cyan-400 hover:underline">View evidence ↗</a>}
                  {r.admin_note && <p className="text-xs text-white/50 mt-2">Note: {r.admin_note}</p>}
                </div>
                {tab === "pending" && (
                  <div className="flex gap-2">
                    <button onClick={() => decide(r, "approve")} disabled={busy === r.id + "approve"}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30 disabled:opacity-50">
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button onClick={() => decide(r, "deny")} disabled={busy === r.id + "deny"}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30 disabled:opacity-50">
                      <X className="w-3.5 h-3.5" /> Deny
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      <AdminDirectVerify />
    </div>
  );
}