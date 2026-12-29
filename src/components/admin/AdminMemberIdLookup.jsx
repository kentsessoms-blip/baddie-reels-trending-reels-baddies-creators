import { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ExternalLink, IdCard, Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";

// Admin-only: find one member by their personal ID number instead of a
// username. The number is the stable member_number every user is stamped with
// once — it is never a credential, and this panel only reads it.

function tierColor(tier) {
  return tier === "premium" ? "border-fuchsia-400/30 bg-fuchsia-500/10 text-fuchsia-200"
    : "border-white/10 bg-white/5 text-white/50";
}

export default function AdminMemberIdLookup({ onMessage }) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const lookup = async () => {
    const member_number = value.trim();
    if (!member_number || busy) return;
    setBusy(true);
    setResult(null);
    try {
      const res = await base44.functions.invoke("adminUserManagement", { action: "lookup_member_id", member_number });
      const data = res.data || {};
      setResult(data.found ? data : { found: false, member_number: data.member_number || member_number });
    } catch (e) {
      toast({ title: e.response?.data?.error || "Lookup failed", variant: "destructive" });
    }
    setBusy(false);
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <IdCard className="h-4 w-4 text-fuchsia-300" /> Look up a member by ID number
      </p>
      <p className="text-xs leading-relaxed text-white/50">
        Enter the permanent BD Member ID or legacy M number to open that member without
        needing their username.
      </p>
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && lookup()}
            placeholder="BD-… or M48213905"
            aria-label="Personal ID number"
            className="pl-9 bg-white/5 border-white/10 font-mono tracking-wider"
          />
        </div>
        <button
          type="button"
          onClick={lookup}
          disabled={busy || !value.trim()}
          className="min-h-9 rounded-lg bg-fuchsia-500 px-4 text-sm font-bold text-white transition hover:bg-fuchsia-400 disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Look up"}
        </button>
      </div>

      {result && !result.found && (
        <p role="status" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70">
          No member found with ID <span className="font-mono text-white/90">{result.member_number}</span>. Check the
          number, or the member may not have an ID assigned yet.
        </p>
      )}

      {result && result.found && (
        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <button type="button" onClick={() => onMessage?.(result)} className="text-left font-medium hover:underline">{result.name || result.username || result.email}</button>
              <p className="text-xs text-white/40">{result.email}</p>
              {result.username && <p className="text-xs text-fuchsia-400">@{result.username}</p>}
            </div>
            <div className="flex items-center gap-2">
              <span className={`rounded border px-2 py-0.5 text-[11px] capitalize ${tierColor(result.tier)}`}>{result.tier}</span>
              <span className={`rounded px-2 py-0.5 text-[11px] ${result.status === "suspended" ? "bg-red-500/20 text-red-300" : "bg-emerald-500/20 text-emerald-300"}`}>
                {result.status}
              </span>
            </div>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-white/50">
            <div>
              <dt className="text-white/40">Personal ID</dt>
              <dd className="font-mono tracking-wider text-fuchsia-300">{result.member_id || result.member_number}</dd>
            </div>
            <div>
              <dt className="text-white/40">Joined</dt>
              <dd className="text-white/80">{result.created_date ? new Date(result.created_date).toLocaleDateString() : "—"}</dd>
            </div>
            {result.location && (
              <div className="col-span-2">
                <dt className="text-white/40">Region</dt>
                <dd className="text-white/80">{result.location}</dd>
              </div>
            )}
          </dl>
          {onMessage && <button type="button" onClick={() => onMessage(result)} className="mt-3 mr-4 text-sm text-vibes-pink underline">Message member</button>}
          {result.username && (
            <Link to={`/${result.username}`} target="_blank" className="mt-3 inline-flex items-center gap-1 text-xs text-white/60 hover:text-fuchsia-400">
              <ExternalLink className="h-3 w-3" /> View profile
            </Link>
          )}
        </div>
      )}
    </div>
  );
}