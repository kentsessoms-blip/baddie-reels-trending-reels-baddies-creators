import React, { useState } from "react";

const REASON_LABELS = {
  sexual_content: "Sexual content",
  harassment: "Harassment",
  violence: "Violence",
  hate: "Hate speech",
  spam_scam: "Spam or scam",
  copyright: "Copyright",
  impersonation: "Impersonation",
  underage_safety: "Underage safety",
  other: "Other",
};

const ACTIONS = [
  { value: "none", label: "No action" },
  { value: "warned", label: "Warned creator" },
  { value: "content_removed", label: "Removed content" },
  { value: "user_suspended", label: "Suspended user" },
  { value: "user_banned", label: "Banned user" },
];

const ESCALATIONS = [
  { value: "none", label: "None" },
  { value: "takedown_review", label: "Takedown review" },
  { value: "legal_review", label: "Legal review" },
  { value: "law_enforcement_review", label: "Law enforcement review" },
];

// Reported videos queue: reviewed by a human, resolved with a recorded action
// and escalation path. Nothing auto-removes.
export default function AdminShortsReports({ reports, onAct }) {
  const [drafts, setDrafts] = useState({});

  if (!reports.length) {
    return <p className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/50">No open reports.</p>;
  }

  const set = (id, patch) => setDrafts((d) => ({ ...d, [id]: { ...(d[id] || { action_taken: "none", escalation: "none", reason: "" }), ...patch } }));

  return (
    <ul className="space-y-3">
      {reports.map((r) => {
        const draft = drafts[r.id] || { action_taken: "none", escalation: r.escalation || "none", reason: "" };
        return (
          <li key={r.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-white/90">{REASON_LABELS[r.reason] || r.reason}</p>
                <p className="mt-0.5 text-[11px] text-white/50">
                  /short/{r.short_code || "—"} · creator {r.short_creator_user_id?.slice(0, 8)} · reported {new Date(r.created_date).toLocaleString()}
                </p>
                {r.detail && <p className="mt-1 text-xs text-white/70">{r.detail}</p>}
              </div>
              <span className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white/60">
                {r.status}
              </span>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <select
                value={draft.action_taken}
                onChange={(e) => set(r.id, { action_taken: e.target.value })}
                className="min-h-[38px] rounded-xl border border-white/12 bg-black/30 px-2 text-xs text-white"
              >
                {ACTIONS.map((a) => <option key={a.value} value={a.value} className="bg-[#1a1a24]">{a.label}</option>)}
              </select>
              <select
                value={draft.escalation}
                onChange={(e) => set(r.id, { escalation: e.target.value })}
                className="min-h-[38px] rounded-xl border border-white/12 bg-black/30 px-2 text-xs text-white"
              >
                {ESCALATIONS.map((e) => <option key={e.value} value={e.value} className="bg-[#1a1a24]">{e.label}</option>)}
              </select>
              <input
                value={draft.reason}
                onChange={(e) => set(r.id, { reason: e.target.value })}
                placeholder="Note (recorded)"
                className="min-h-[38px] rounded-xl border border-white/12 bg-black/30 px-3 text-xs text-white placeholder:text-white/35"
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onAct({ action: "resolve_report", report_id: r.id, status: "actioned", ...draft })}
                className="inline-flex min-h-[38px] items-center rounded-full bg-emerald-500 px-4 text-[12px] font-bold text-white"
              >
                Mark actioned
              </button>
              <button
                type="button"
                onClick={() => onAct({ action: "resolve_report", report_id: r.id, status: "dismissed", ...draft })}
                className="inline-flex min-h-[38px] items-center rounded-full border border-white/15 px-4 text-[12px] font-bold text-white/75"
              >
                Dismiss
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}