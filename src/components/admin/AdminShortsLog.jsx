import React from "react";

// Append-only moderation audit trail. Illicit media is never reproduced here —
// only actions, actors, prior/new state and the recorded reason.
export default function AdminShortsLog({ logs }) {
  if (!logs.length) {
    return <p className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/50">No moderation actions recorded yet.</p>;
  }

  return (
    <ul className="space-y-2">
      {logs.map((log) => (
        <li key={log.id} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[12px] font-bold text-fuchsia-200">{log.action}</span>
            <span className="text-[10px] text-white/40">{new Date(log.created_date).toLocaleString()}</span>
          </div>
          <p className="mt-1 text-[11px] text-white/60">
            actor {log.actor_user_id?.slice(0, 8) || "—"}
            {log.target_user_id ? ` · target ${log.target_user_id.slice(0, 8)}` : ""}
            {log.short_id ? ` · short ${log.short_id.slice(0, 8)}` : ""}
          </p>
          {(log.prior_state || log.new_state) && (
            <p className="mt-1 text-[11px] text-white/45">
              {log.prior_state || "—"} → {log.new_state || "—"}
            </p>
          )}
          {log.reason && <p className="mt-1 text-[11px] text-white/70">Reason: {log.reason}</p>}
        </li>
      ))}
    </ul>
  );
}