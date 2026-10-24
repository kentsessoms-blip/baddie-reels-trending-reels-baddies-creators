import React, { useRef, useState } from "react";
import { Flag, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// Reasons map to the existing moderation queue's own reason values, so profile
// reports land in the same admin review list as vibe reports.
const REASONS = [
  { value: "spam", label: "Spam or scam" },
  { value: "impersonation", label: "Impersonation" },
  { value: "harassment", label: "Harassment" },
  { value: "inappropriate", label: "Inappropriate content" },
  { value: "other", label: "Something else" },
];

export default function ProfileReportDialog({ profile, open, onOpenChange }) {
  const openedAt = useRef(Date.now());
  const [reason, setReason] = useState("");
  const [detail, setDetail] = useState("");
  const [company, setCompany] = useState(""); // honeypot: bots fill it, humans never see it
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const close = () => {
    onOpenChange(false);
    window.setTimeout(() => {
      setReason("");
      setDetail("");
      setCompany("");
      setError("");
      setDone(false);
      setBusy(false);
      openedAt.current = Date.now();
    }, 250);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!reason || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await base44.functions.invoke("reportProfile", {
        username: profile?.username,
        reason,
        detail,
        company,
        elapsed_ms: Date.now() - openedAt.current,
      });
      if (res.data?.error) throw new Error(res.data.error);
      setDone(true);
    } catch (err) {
      setError(err?.response?.data?.error || "Your report could not be submitted. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? onOpenChange(true) : close())}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Flag className="h-4 w-4 text-muted-foreground" aria-hidden="true" />Report this profile
          </DialogTitle>
          <DialogDescription>
            Reports are private. Only the BaddieLink moderation team sees them, and reporting never changes the profile automatically.
          </DialogDescription>
        </DialogHeader>

        {done ? (
          <div className="py-6 text-center">
            <p className="text-sm font-semibold">Report received</p>
            <p className="mt-1 text-xs text-muted-foreground">Thank you. Our moderation team will review it.</p>
            <button type="button" onClick={close} className="mt-5 min-h-11 rounded-full bg-muted px-5 text-sm font-semibold">
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <fieldset className="space-y-2">
              <legend className="sr-only">Reason for reporting</legend>
              {REASONS.map((r) => (
                <label
                  key={r.value}
                  className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-4 text-sm font-semibold ${
                    reason === r.value ? "border-primary bg-primary/10" : "border-border"
                  }`}
                >
                  <input
                    type="radio"
                    name="report-reason"
                    value={r.value}
                    checked={reason === r.value}
                    onChange={() => setReason(r.value)}
                    className="h-4 w-4"
                  />
                  {r.label}
                </label>
              ))}
            </fieldset>

            <textarea
              value={detail}
              onChange={(e) => setDetail(e.target.value.slice(0, 1000))}
              placeholder="Anything else the moderator should know (optional)"
              aria-label="Additional details"
              className="min-h-20 w-full rounded-xl border border-border bg-background p-3 text-sm"
            />

            {/* Honeypot — hidden from people and screen readers. */}
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={!reason || busy}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-primary-foreground disabled:opacity-40"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null} Submit report
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}