import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";
import { Loader2, Search, Sparkles, Clock3, ShieldCheck } from "lucide-react";
import { formatTrialDate, trialDaysLabel } from "@/lib/premiumTrialCopy";

// Admin-only, audited, one-time grant of the 14-day Premium trial to a single
// eligible existing Free account. The server refuses paid/comped members and
// members who already used their trial; this panel only previews and calls it.
export default function AdminTrialGrant() {
  const [query, setQuery] = useState("");
  const [reason, setReason] = useState("");
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState("");

  const lookupBody = (extra) => {
    const clean = query.trim().replace(/^@/, "").toLowerCase();
    return clean.includes("@") ? { email: clean, ...extra } : { username: clean, ...extra };
  };

  const checkMember = async (e) => {
    e?.preventDefault();
    if (!query.trim()) return;
    setBusy("search");
    setPreview(null);
    try {
      const res = await base44.functions.invoke("adminGrantPremiumTrial", lookupBody({ dry_run: true }));
      if (res.data?.error) throw new Error(res.data.error);
      setPreview(res.data);
    } catch (error) {
      toast({ title: error.message || "Lookup failed", variant: "destructive" });
    } finally {
      setBusy("");
    }
  };

  const grant = async () => {
    if (!preview?.member) return;
    setBusy("grant");
    try {
      const res = await base44.functions.invoke("adminGrantPremiumTrial", lookupBody({ reason }));
      if (res.data?.error) throw new Error(res.data.error);
      setPreview({ ...preview, would_grant: false, entitlement: res.data.entitlement });
      toast({ title: `14-day Premium trial granted to ${preview.member.username ? `@${preview.member.username}` : preview.member.email}` });
    } catch (error) {
      toast({ title: error.message || "Grant failed", variant: "destructive" });
    } finally {
      setBusy("");
    }
  };

  const entitlement = preview?.entitlement;
  const trial = entitlement?.trial;

  return (
    <div className="mt-8 max-w-xl rounded-2xl border border-white/10 bg-white/5 p-5">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-white/80">
        <Sparkles className="w-4 h-4 text-fuchsia-300" /> 14-day Premium trial (one-time)
      </h3>
      <p className="mt-1 text-xs text-white/50 leading-relaxed">
        Grants a single eligible Free account the software trial. Audited. Paid or comped members are refused, and a member can only ever receive one trial.
      </p>

      <form onSubmit={checkMember} className="relative mt-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by @username or email" className="pl-9 bg-white/5 border-white/10" />
        <Button type="submit" size="sm" disabled={busy === "search"} className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 rounded-lg bg-fuchsia-500">
          {busy === "search" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Check"}
        </Button>
      </form>

      {preview?.member && (
        <div className="mt-4 space-y-3 rounded-xl border border-white/10 bg-black/20 p-4">
          <div>
            <p className="font-semibold">{preview.member.display_name || preview.member.email}</p>
            <p className="text-xs text-fuchsia-400">{preview.member.username ? `@${preview.member.username}` : preview.member.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg border border-white/15 bg-white/5">{entitlement?.plan_label}</span>
            {entitlement?.source === "paid" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-500/30 bg-emerald-500/15 text-emerald-300 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" /> Paid plan protected
              </span>
            )}
            {trial && (
              <span className="inline-flex items-center gap-1 text-white/60">
                <Clock3 className="w-3.5 h-3.5" />
                {trial.active ? `Trial active · ${trialDaysLabel(trial.days_left)} · ends ${formatTrialDate(trial.ends_at)}` : `Trial ${trial.status} · ended ${formatTrialDate(trial.ends_at)}`}
              </span>
            )}
          </div>

          {preview.would_grant ? (
            <>
              <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (recorded in the audit log)" className="bg-white/5 border-white/10 text-xs" />
              <Button onClick={grant} disabled={busy === "grant"} className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
                {busy === "grant" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Grant one-time 14-day Premium trial"}
              </Button>
            </>
          ) : (
            <p className="text-xs text-amber-300/90">
              {entitlement?.source === "paid"
                ? "Already on a paid or comped plan — their billing entitlement is left untouched."
                : trial ? "This member already used their one-time trial. Trials are never repeated." : "Not eligible."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}