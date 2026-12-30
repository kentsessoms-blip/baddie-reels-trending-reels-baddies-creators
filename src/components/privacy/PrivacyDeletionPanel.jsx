import React, { useState } from "react";
import { base44 } from "@/api/base44Client";

function formatDate(value) {
  if (!value) return "";
  try {
    return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  } catch (_e) {
    return "";
  }
}

// Request, confirm by email, 14 day grace period, then deletion. Nothing here
// deletes anything itself: the request only ever schedules it.
export default function PrivacyDeletionPanel({ deletion, retentionNote, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const request = async () => {
    setBusy(true); setError(""); setMessage("");
    try {
      const res = await base44.functions.invoke("requestAccountDeletion", {});
      const status = res.data?.status;
      setMessage(
        status === "scheduled"
          ? "Your deletion is already scheduled. You can cancel it below."
          : `Confirmation sent to ${res.data?.emailed_to || "your email"}. Open the link to start the 14 day grace period.`,
      );
      onChanged?.();
    } catch (err) {
      setError(err?.response?.data?.error || "The deletion request could not be started.");
    } finally {
      setBusy(false);
    }
  };

  const cancel = async () => {
    setBusy(true); setError(""); setMessage("");
    try {
      await base44.functions.invoke("cancelAccountDeletion", {});
      setMessage("Deletion canceled. Your account stays as it is.");
      onChanged?.();
    } catch (err) {
      setError(err?.response?.data?.error || "The deletion could not be canceled.");
    } finally {
      setBusy(false);
    }
  };

  const status = deletion?.status || "";

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
      <h2 className="text-base font-bold text-white">Delete your account</h2>

      {status === "scheduled" ? (
        <div className="mt-2 space-y-2">
          <p className="text-[13px] leading-snug text-white/70">
            Your account is scheduled for deletion on <strong className="text-white">{formatDate(deletion.scheduled_for)}</strong>.
            Everything keeps working until then, and you can cancel any time before that date.
          </p>
          <button type="button" onClick={cancel} disabled={busy} className="min-h-10 rounded-full bg-white px-4 text-[13px] font-bold text-[#0b0b10] hover:bg-white/90 disabled:opacity-60">
            {busy ? "Working…" : "Cancel deletion"}
          </button>
        </div>
      ) : status === "awaiting_confirmation" ? (
        <div className="mt-2 space-y-2">
          <p className="text-[13px] leading-snug text-white/70">
            We emailed you a confirmation link. Open it to start the 14 day grace period. Nothing is deleted until you do.
          </p>
          <button type="button" onClick={cancel} disabled={busy} className="min-h-10 rounded-full border border-white/25 px-4 text-[13px] font-semibold text-white/85 hover:border-white/50 hover:text-white disabled:opacity-60">
            {busy ? "Working…" : "Cancel request"}
          </button>
        </div>
      ) : (
        <div className="mt-2 space-y-2">
          <p className="text-[13px] leading-snug text-white/70">
            You will get an email to confirm. After you confirm there is a 14 day grace period you can cancel, then your personal data is removed.
          </p>
          <button type="button" onClick={request} disabled={busy} className="min-h-10 rounded-full border border-rose-400/40 px-4 text-[13px] font-semibold text-rose-200 hover:border-rose-300 hover:text-rose-100 disabled:opacity-60">
            {busy ? "Working…" : "Request account deletion"}
          </button>
        </div>
      )}

      {message ? <p className="mt-2 text-[12px] text-emerald-300">{message}</p> : null}
      {error ? <p className="mt-2 text-[12px] text-rose-300">{error}</p> : null}

      <p className="mt-3 rounded-xl border border-white/10 bg-black/30 p-3 text-[11px] leading-relaxed text-white/45">
        {retentionNote}
      </p>
    </section>
  );
}