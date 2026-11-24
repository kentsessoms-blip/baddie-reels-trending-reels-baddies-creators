import React, { useEffect, useState } from "react";
import { AlertTriangle, Save } from "lucide-react";

// Release gates and limits. These are conservative defaults, not an approved
// budget: the backend refuses to enable public launch without an approved adult
// age-assurance provider, and refuses uploads while the video provider is
// unconfigured.
const TOGGLES = [
  { key: "shorts_enabled", label: "Baddie Reels video uploads enabled", hint: "Master switch for uploads (link vibes work without it)." },
  { key: "uploads_enabled", label: "Uploads enabled", hint: "Requires the video provider to be configured." },
  { key: "public_launch_enabled", label: "General public launch", hint: "Blocked until an approved adult age-assurance provider is set." },
  { key: "ai_review_enabled", label: "Automatic first-pass review (Baddie Reels)", hint: "Clearly safe vibes publish automatically; flagged, unclear or unscreenable ones wait for a person. Never rejects." },
  { key: "manual_review_required", label: "Manual review before publication", hint: "The plain gate, used when automatic review is off: every submission then waits for a human." },
  { key: "age_assurance_required", label: "Require adult eligibility", hint: "Applies to viewers and uploaders." },
  { key: "teen_environment_isolation", label: "Deny teen-flagged accounts", hint: "Enforced at the API level." },
  { key: "analytics_enabled", label: "Record playback analytics", hint: "De-duplicated, retention-limited." },
];

const NUMBERS = [
  { key: "min_duration_seconds", label: "Min duration (s)" },
  { key: "max_duration_seconds", label: "Max duration (s)" },
  { key: "max_file_bytes", label: "Max file size (bytes)" },
  { key: "max_caption_length", label: "Max caption length" },
  { key: "max_hashtags", label: "Max hashtags" },
  { key: "max_tagged_users", label: "Max tagged users" },
  { key: "daily_upload_limit", label: "Uploads per user per day" },
  { key: "concurrent_uploads", label: "Concurrent uploads per user" },
  { key: "max_account_storage_bytes", label: "Max account storage (bytes)" },
  { key: "daily_playback_allowance", label: "Playback sessions per day" },
  { key: "monthly_provider_budget_cents", label: "Provider budget guard (cents)" },
  { key: "analytics_retention_days", label: "Analytics retention (days)" },
];

const PROVIDERS = ["none", "provider_age_estimation", "government_id_check", "credit_card_check", "government_database_check"];

export default function AdminShortsConfig({ config, provider, onAct }) {
  const [draft, setDraft] = useState(config || {});
  const [note, setNote] = useState("");

  useEffect(() => setDraft(config || {}), [config]);
  if (!config) return null;

  const changed = Object.keys(draft).some((k) => draft[k] !== config[k]);
  const set = (key, value) => setDraft((d) => ({ ...d, [key]: value }));

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <h3 className="text-sm font-bold text-white/85">Video provider</h3>
        <p className="mt-1 text-[11px] text-white/55">
          {provider?.configured
            ? "Configured: API, playback signing and webhook all present."
            : `Not fully configured. Missing: ${(provider?.missing_secrets || []).join(", ") || "unknown"}.`}
        </p>
        <ul className="mt-2 space-y-1 text-[11px] text-white/50">
          <li>API keys: {provider?.api_configured ? "present" : "missing"}</li>
          <li>Playback signing keys: {provider?.playback_configured ? "present" : "missing"}</li>
          <li>Webhook signing secret: {provider?.webhook_configured ? "present" : "missing"}</li>
        </ul>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <h3 className="text-sm font-bold text-white/85">Switches</h3>
        <div className="mt-3 space-y-2">
          {TOGGLES.map((t) => (
            <label key={t.key} className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-black/20 px-3 py-2">
              <span>
                <span className="block text-[12px] font-semibold text-white/85">{t.label}</span>
                <span className="block text-[10px] text-white/45">{t.hint}</span>
              </span>
              <input
                type="checkbox"
                checked={!!draft[t.key]}
                onChange={(e) => set(t.key, e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-fuchsia-500"
              />
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <h3 className="text-sm font-bold text-white/85">Adult eligibility provider</h3>
        <select
          value={draft.age_assurance_provider || "none"}
          onChange={(e) => set("age_assurance_provider", e.target.value)}
          className="mt-2 min-h-[40px] w-full rounded-xl border border-white/12 bg-black/30 px-2 text-xs text-white"
        >
          {PROVIDERS.map((p) => <option key={p} value={p} className="bg-[#1a1a24]">{p}</option>)}
        </select>
        <p className="mt-2 flex items-start gap-2 text-[11px] text-amber-200/90">
          <AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0" />
          A self-attested age check is not accepted here. Public launch stays blocked while this is “none”.
        </p>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <h3 className="text-sm font-bold text-white/85">Limits &amp; cost guards</h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {NUMBERS.map((n) => (
            <label key={n.key} className="block">
              <span className="text-[10px] uppercase tracking-wider text-white/45">{n.label}</span>
              <input
                type="number"
                value={draft[n.key] ?? 0}
                onChange={(e) => set(n.key, Number(e.target.value))}
                className="mt-1 min-h-[38px] w-full rounded-xl border border-white/12 bg-black/30 px-3 text-xs text-white"
              />
            </label>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-white/50">
          Estimated provider spend this period: {(Number(config.monthly_provider_spend_cents || 0) / 100).toFixed(2)} of $
          {(Number(config.monthly_provider_budget_cents || 0) / 100).toFixed(2)} guard. This estimate is not a bill — review the provider's own usage figures.
        </p>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Reason for this change (recorded)"
          className="min-h-[40px] flex-1 rounded-xl border border-white/12 bg-black/30 px-3 text-xs text-white placeholder:text-white/35"
        />
        <button
          type="button"
          disabled={!changed}
          onClick={() => onAct({ action: "update_config", config: draft, reason: note })}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-fuchsia-500 px-5 text-[12px] font-bold text-white disabled:opacity-40"
        >
          <Save className="h-3.5 w-3.5" /> Save settings
        </button>
      </div>
    </div>
  );
}