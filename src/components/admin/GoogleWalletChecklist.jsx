import React from "react";
import { Check, X } from "lucide-react";

function StatusRow({ ok, label, value }) {
  return (
    <li className="flex items-start gap-2 text-sm">
      {ok ? <Check className="w-4 h-4 mt-0.5 text-emerald-400 shrink-0" /> : <X className="w-4 h-4 mt-0.5 text-amber-400 shrink-0" />}
      <span className="min-w-0">
        <span className={ok ? "text-white/80" : "text-white/60"}>{label}</span>
        {value && <span className="block text-[11px] text-white/40 break-all">{value}</span>}
      </span>
    </li>
  );
}

// Read-only readiness report from the server. Never receives credential values.
export default function GoogleWalletChecklist({ status }) {
  if (!status) return null;
  const c = status.credentials || {};
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5 space-y-4">
      <div>
        <h3 className="font-semibold">Setup status</h3>
        <p className="text-xs text-white/50 mt-0.5">
          {status.configured ? "All required values are present." : "Not configured yet — the items marked below are still missing."}
        </p>
      </div>
      <ul className="space-y-2">
        <StatusRow ok={c.service_account_secret_present} label="Google Cloud service account secret" value={c.service_account_email || "Not set"} />
        <StatusRow ok={c.issuer_id_present} label="Issuer ID from the Google Pay & Wallet console" />
        <StatusRow ok={c.class_id_present} label="Pass class suffix" />
        <StatusRow ok={c.origins_present} label="Allowed save origins" value={(c.allowed_origins || []).join(", ")} />
        <StatusRow ok={!!status.verified_at} label="Live issuer authorization check" value={status.verification_detail || "Not run yet"} />
        <StatusRow ok={!!status.production_issuance_enabled} label="Member issuance (explicit rollout approval)" value={status.production_issuance_enabled ? "Enabled" : "Disabled — testing only"} />
      </ul>
      {status.missing?.length > 0 && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
          <p className="text-xs font-semibold text-amber-200">Still needed from the owner</p>
          <ul className="mt-1 space-y-1 text-xs text-amber-100/80 list-disc pl-4">
            {status.missing.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}