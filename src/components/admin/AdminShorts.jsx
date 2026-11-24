import React, { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw, CheckCircle2, XCircle, Trash2, RotateCcw, ExternalLink } from "lucide-react";
import AdminShortsReports from "@/components/admin/AdminShortsReports";
import AdminShortsUsers from "@/components/admin/AdminShortsUsers";
import AdminShortsConfig from "@/components/admin/AdminShortsConfig";
import AdminShortsLog from "@/components/admin/AdminShortsLog";
import AdminReelsQueue from "@/components/admin/AdminReelsQueue";
import { shortsCall } from "@/lib/shorts";

// Baddie Reels moderation console. Nothing is automated: a human approves or
// removes every video, and every action is written to the append-only log.
const TABS = [
  { id: "pending", label: "Pending Review" },
  { id: "reported", label: "Reported" },
  { id: "removed", label: "Removed" },
  { id: "reels", label: "Baddie Reels feed" },
  { id: "users", label: "Users & Testers" },
  { id: "config", label: "Release Gates" },
  { id: "log", label: "Action Log" },
];

export default function AdminShorts() {
  const [queue, setQueue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("pending");
  const [reasons, setReasons] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setQueue(await shortsCall("getShortsAdminQueue", {}));
    } catch {
      setError("The Baddie Reels queue couldn't load.");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (payload) => {
    setBusyId(payload.short_id || payload.user_id || payload.action);
    setError(null);
    try {
      const res = await shortsCall("adminModerateShort", { ...payload, reason: reasons[payload.short_id || payload.user_id] || payload.reason });
      if (res?.error) setError(res.error);
      await load();
    } catch (e) {
      setError(e?.response?.data?.error || "That action failed.");
    }
    setBusyId(null);
  };

  if (loading && !queue) {
    return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-white/40" /></div>;
  }
  if (error && !queue) {
    return <p className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-100">{error}</p>;
  }

  const shortRow = (short, actions) => (
    <li key={short.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white/90">{short.caption || "Untitled vibe"}</p>
          <p className="mt-0.5 text-[11px] text-white/50">
            @{short.creator_username || "unknown"} · /short/{short.short_code} · {Math.round(short.duration || 0)}s ·{" "}
            <span className="text-white/70">{short.status}</span>
          </p>
          {short.reported_count > 0 && <p className="mt-0.5 text-[11px] text-amber-300">{short.reported_count} report(s)</p>}
          {short.removal_reason && <p className="mt-0.5 text-[11px] text-white/45">Removed: {short.removal_reason}</p>}
        </div>
        <a href={`/short/${short.short_code}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] font-semibold text-fuchsia-300">
          Open <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <input
        value={reasons[short.id] || ""}
        onChange={(e) => setReasons((r) => ({ ...r, [short.id]: e.target.value }))}
        placeholder="Moderator note / reason (recorded)"
        className="mt-3 min-h-[38px] w-full rounded-xl border border-white/12 bg-black/30 px-3 text-xs text-white placeholder:text-white/35 focus:border-fuchsia-400/60 focus:outline-none"
      />

      <div className="mt-3 flex flex-wrap gap-2">
        {actions.map((a) => (
          <button
            key={a.action}
            type="button"
            disabled={busyId === short.id}
            onClick={() => act({ action: a.action, short_id: short.id })}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-[12px] font-bold disabled:opacity-50 ${a.style}`}
          >
            {a.Icon ? <a.Icon className="h-3.5 w-3.5" /> : null} {a.label}
          </button>
        ))}
      </div>
    </li>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold">Baddie Reels</h2>
          <p className="text-xs text-white/50">
            {queue?.provider?.configured ? "Video provider configured" : `Provider not configured — missing ${queue?.provider?.missing_secrets?.join(", ")}`}
          </p>
        </div>
        <button type="button" onClick={load} className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/15 px-4 text-xs font-semibold text-white/75">
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {!!queue?.release_gates && (
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="text-[10px] uppercase tracking-wider text-white/45">Public launch</p>
            <p className={`mt-1 text-sm font-bold ${queue.release_gates.public_launch_enabled ? "text-emerald-300" : "text-amber-300"}`}>
              {queue.release_gates.public_launch_enabled ? "Enabled" : "Blocked"}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="text-[10px] uppercase tracking-wider text-white/45">Age assurance provider</p>
            <p className="mt-1 text-sm font-bold text-white/85">{queue.release_gates.age_assurance_provider}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="text-[10px] uppercase tracking-wider text-white/45">Manual review</p>
            <p className="mt-1 text-sm font-bold text-white/85">{queue.release_gates.manual_review_required ? "Required" : "Off"}</p>
          </div>
        </div>
      )}

      {error && <p className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-100">{error}</p>}

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${tab === t.id ? "border border-fuchsia-500/30 bg-fuchsia-500/20 text-fuchsia-200" : "text-white/50 hover:text-white"}`}
          >
            {t.label}
            {t.id === "pending" && queue?.pending?.length ? ` (${queue.pending.length})` : ""}
            {t.id === "reported" && queue?.reported?.length ? ` (${queue.reported.length})` : ""}
          </button>
        ))}
      </div>

      {tab === "pending" &&
        (queue?.pending?.length ? (
          <ul className="space-y-3">
            {queue.pending.map((s) =>
              shortRow(s, [
                { action: "approve", label: "Approve & publish", Icon: CheckCircle2, style: "bg-emerald-500 text-white" },
                { action: "reject", label: "Reject", Icon: XCircle, style: "border border-rose-400/40 text-rose-200" },
                { action: "remove", label: "Remove", Icon: Trash2, style: "border border-white/15 text-white/70" },
              ])
            )}
          </ul>
        ) : (
          <p className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/50">Nothing waiting for review.</p>
        ))}

      {tab === "reported" && <AdminShortsReports reports={queue?.reported || []} onAct={act} busy={loading} />}

      {tab === "removed" &&
        (queue?.removed?.length ? (
          <ul className="space-y-3">
            {queue.removed.map((s) =>
              shortRow(s, [
                { action: "restore", label: "Restore for re-review", Icon: RotateCcw, style: "border border-white/15 text-white/80" },
                { action: "remove", label: "Keep removed", Icon: Trash2, style: "border border-rose-400/40 text-rose-200" },
              ])
            )}
          </ul>
        ) : (
          <p className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/50">No removed vibes.</p>
        ))}

      {tab === "users" && <AdminShortsUsers queue={queue} onAct={act} />}
      {tab === "config" && <AdminShortsConfig config={queue?.config} provider={queue?.provider} onAct={act} />}
      {tab === "reels" && <AdminReelsQueue />}
      {tab === "log" && <AdminShortsLog logs={queue?.logs || []} />}
    </div>
  );
}