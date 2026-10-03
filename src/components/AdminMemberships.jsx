import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import AdminTrialGrant from "@/components/admin/AdminTrialGrant";
import { Loader2, Search, Sparkles, ShieldCheck, Crown } from "lucide-react";

const PLANS = [
  { id: "basic", label: "Baddie Basic" },
  { id: "pro", label: "Baddie Pro" },
  { id: "vip", label: "Baddie VIP" },
];

const planLabel = (plan) => PLANS.find((p) => p.id === plan)?.label || (plan ? `Baddie ${plan}` : "Free");

export default function AdminMemberships() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [searching, setSearching] = useState(false);
  const [plan, setPlan] = useState("pro");
  const [busy, setBusy] = useState(false);

  const runSearch = async (e) => {
    e?.preventDefault();
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    setResult(null);
    try {
      const clean = q.replace(/^@/, "").toLowerCase();
      let profile = null;
      // Try username first
      if (!q.includes("@")) {
        const found = await base44.entities.BaddieProfile.filter({ username: clean });
        profile = found[0] || null;
      }
      // Otherwise treat as email: find the user, then their profile
      if (!profile && q.includes("@")) {
        const users = await base44.entities.User.filter({ email: clean });
        const targetUser = (users || []).find((u) => (u.email || "").toLowerCase() === clean);
        if (targetUser) {
          const found = await base44.entities.BaddieProfile.filter({ created_by_id: targetUser.id });
          profile = found[0] || null;
        }
      }
      if (!profile) {
        setResult({ notFound: true });
      } else {
        setResult({ profile });
      }
    } catch (e) {
      setResult({ notFound: true });
    } finally {
      setSearching(false);
    }
  };

  const grant = async () => {
    if (!result?.profile) return;
    setBusy(true);
    try {
      const res = await base44.functions.invoke("grantFreeMembership", {
        username: result.profile.username,
        plan,
      });
      if (res.data?.ok) {
        toast({ title: `Granted ${planLabel(plan)} to @${result.profile.username}` });
        setResult({ profile: { ...result.profile, subscription_plan: plan, membership_comped: true, is_pro: plan !== "basic", subscription_status: "active" } });
      } else {
        toast({ title: res.data?.error || "Grant failed", variant: "destructive" });
      }
    } catch (e) {
      toast({ title: e.message || "Grant failed", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const revoke = async () => {
    if (!result?.profile) return;
    setBusy(true);
    try {
      const res = await base44.functions.invoke("grantFreeMembership", {
        username: result.profile.username,
        revoke: true,
      });
      if (res.data?.ok) {
        toast({ title: `Revoked membership from @${result.profile.username}` });
        setResult({ profile: { ...result.profile, subscription_plan: "free", membership_comped: false, is_pro: false, subscription_status: null } });
      } else {
        toast({ title: res.data?.error || "Revoke failed", variant: "destructive" });
      }
    } catch (e) {
      toast({ title: e.message || "Revoke failed", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-xl">
      <form onSubmit={runSearch} className="relative mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by @username or email"
          className="pl-9 bg-white/5 border-white/10"
        />
        <Button type="submit" size="sm" disabled={searching} className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 rounded-lg bg-fuchsia-500">
          {searching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Find"}
        </Button>
      </form>

      {result?.notFound && (
        <div className="p-6 rounded-2xl border border-white/10 bg-white/5 text-center">
          <p className="text-sm text-white/50">No member found for "<span className="text-white/70">{query}</span>".</p>
        </div>
      )}

      {result?.profile && (
        <div className="p-5 rounded-2xl border border-white/10 bg-white/5 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center font-bold text-lg">
              {result.profile.display_name?.[0]?.toUpperCase() || "?"}
            </div>
            <div className="min-w-0">
              <p className="font-semibold truncate">{result.profile.display_name}</p>
              <p className="text-xs text-fuchsia-400 truncate">@{result.profile.username}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs uppercase tracking-wider text-white/40">Current:</span>
            <span className="px-2.5 py-1 rounded-lg border border-white/15 bg-white/5 text-sm font-medium">
              {planLabel(result.profile.subscription_plan)}
            </span>
            {result.profile.membership_comped && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-500/30 bg-emerald-500/15 text-emerald-300 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" /> Comped
              </span>
            )}
            {result.profile.subscription_status && !result.profile.membership_comped && (
              <span className="text-xs text-white/40">{result.profile.subscription_status}</span>
            )}
          </div>

          <div>
            <p className="text-xs uppercase tracking-wider text-white/40 mb-2">Grant free plan</p>
            <div className="grid grid-cols-3 gap-2">
              {PLANS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPlan(p.id)}
                  className={`px-3 py-2.5 rounded-xl text-sm font-medium transition ${plan === p.id ? "bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/40" : "border border-white/10 bg-white/5 text-white/60 hover:border-white/20"}`}
                >
                  {p.label.replace("Baddie ", "")}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={grant} disabled={busy} className="flex-1 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Grant free
            </Button>
            {result.profile.membership_comped && (
              <Button onClick={revoke} disabled={busy} variant="outline" className="rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
                <Crown className="w-4 h-4" /> Revoke
              </Button>
            )}
          </div>
        </div>
      )}

      <AdminTrialGrant />
    </div>
  );
}