import React, { useState } from "react";
import { Ban, Clock, UserCheck, ShieldCheck } from "lucide-react";

// Restrictions, test accounts and adult eligibility.
// The adult assurance record only accepts meaningful methods — a self-attested
// check is deliberately not an option, because it isn't verification.
const RESTRICTIONS = [
  { type: "warn", label: "Warn", Icon: ShieldCheck, style: "border border-amber-400/40 text-amber-200" },
  { type: "temp_suspension", label: "Temp suspension (24h)", Icon: Clock, style: "border border-orange-400/40 text-orange-200", hours: 24 },
  { type: "permanent_ban", label: "Permanent ban", Icon: Ban, style: "bg-rose-500 text-white" },
  { type: "disable_uploading", label: "Disable uploading", Icon: Ban, style: "border border-white/15 text-white/75" },
  { type: "disable_commenting", label: "Disable commenting", Icon: Ban, style: "border border-white/15 text-white/75" },
];

const ASSURANCE_METHODS = [
  { value: "provider_age_estimation", label: "Provider age estimation" },
  { value: "government_id_check", label: "Government ID check" },
  { value: "credit_card_check", label: "Credit card check" },
  { value: "government_database_check", label: "Government database check" },
  { value: "manual_admin_attestation", label: "Manual admin attestation (verified out-of-band)" },
];

export default function AdminShortsUsers({ queue, onAct }) {
  const [target, setTarget] = useState("");
  const [note, setNote] = useState("");
  const [method, setMethod] = useState("provider_age_estimation");

  const restrictions = queue?.restrictions || [];
  const testers = queue?.testers || [];
  const assurance = queue?.adult_assurance || [];

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <h3 className="text-sm font-bold text-white/85">Issue a restriction</h3>
        <p className="mt-1 text-[11px] text-white/50">
          Restrictions are enforced by the API on upload, playback, commenting and discovery — not by hiding buttons.
        </p>
        <input
          value={target}
          onChange={(e) => setTarget(e.target.value.trim())}
          placeholder="User ID"
          className="mt-3 min-h-[40px] w-full rounded-xl border border-white/12 bg-black/30 px-3 text-xs text-white placeholder:text-white/35"
        />
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Reason (recorded in the audit log)"
          className="mt-2 min-h-[40px] w-full rounded-xl border border-white/12 bg-black/30 px-3 text-xs text-white placeholder:text-white/35"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {RESTRICTIONS.map((r) => (
            <button
              key={r.type}
              type="button"
              disabled={!target}
              onClick={() => onAct({ action: "restrict_user", user_id: target, type: r.type, duration_hours: r.hours, reason: note })}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-[12px] font-bold disabled:opacity-40 ${r.style}`}
            >
              <r.Icon className="h-3.5 w-3.5" /> {r.label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <h3 className="text-sm font-bold text-white/85">Active restrictions</h3>
        {restrictions.length ? (
          <ul className="mt-3 space-y-2">
            {restrictions.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/20 px-3 py-2">
                <span className="text-[11px] text-white/70">
                  {r.type} · user {r.user_id?.slice(0, 8)} · {r.reason || "no reason"}
                  {r.expires_at ? ` · expires ${new Date(r.expires_at).toLocaleString()}` : ""}
                </span>
                <button
                  type="button"
                  onClick={() => onAct({ action: "clear_restriction", restriction_id: r.id, reason: note })}
                  className="text-[11px] font-bold text-fuchsia-300"
                >
                  Clear
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs text-white/45">No active restrictions.</p>
        )}
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <h3 className="flex items-center gap-2 text-sm font-bold text-white/85">
          <UserCheck className="h-4 w-4 text-fuchsia-300" /> Adult eligibility
        </h3>
        <p className="mt-1 text-[11px] text-white/50">
          Only meaningful checks count. Until a provider is integrated, accounts must be verified as eligible adults out-of-band.
        </p>
        <select
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          className="mt-3 min-h-[40px] w-full rounded-xl border border-white/12 bg-black/30 px-2 text-xs text-white"
        >
          {ASSURANCE_METHODS.map((m) => <option key={m.value} value={m.value} className="bg-[#1a1a24]">{m.label}</option>)}
        </select>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!target}
            onClick={() => onAct({ action: "set_adult_assurance", user_id: target, status: "approved", method, reason: note })}
            className="inline-flex min-h-[38px] items-center rounded-full bg-emerald-500 px-4 text-[12px] font-bold text-white disabled:opacity-40"
          >
            Record approval
          </button>
          <button
            type="button"
            disabled={!target}
            onClick={() => onAct({ action: "set_adult_assurance", user_id: target, status: "revoked", method, reason: note })}
            className="inline-flex min-h-[38px] items-center rounded-full border border-rose-400/40 px-4 text-[12px] font-bold text-rose-200 disabled:opacity-40"
          >
            Revoke
          </button>
        </div>
        {assurance.length > 0 && (
          <ul className="mt-3 space-y-1">
            {assurance.map((a) => (
              <li key={a.id} className="text-[11px] text-white/60">
                {a.status} · {a.method} · user {a.user_id?.slice(0, 8)}
                {a.provider_name ? ` · ${a.provider_name}` : ""}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <h3 className="text-sm font-bold text-white/85">Authorized test accounts</h3>
        <p className="mt-1 text-[11px] text-white/50">
          Test accounts unlock Baddie Reels uploads before public launch. Add accounts verified as eligible adults first.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!target}
            onClick={() => onAct({ action: "add_tester", user_id: target, adult_assured: true, reason: note })}
            className="inline-flex min-h-[38px] items-center rounded-full bg-fuchsia-500 px-4 text-[12px] font-bold text-white disabled:opacity-40"
          >
            Add tester
          </button>
        </div>
        {testers.length ? (
          <ul className="mt-3 space-y-1.5">
            {testers.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-2 text-[11px] text-white/65">
                <span>
                  user {t.user_id?.slice(0, 8)} {t.user_email ? `· ${t.user_email}` : ""} · adult_assured: {String(!!t.adult_assured)}
                </span>
                <button type="button" onClick={() => onAct({ action: "remove_tester", tester_id: t.id })} className="font-bold text-rose-300">
                  Remove
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs text-white/45">No test accounts added.</p>
        )}
      </section>
    </div>
  );
}