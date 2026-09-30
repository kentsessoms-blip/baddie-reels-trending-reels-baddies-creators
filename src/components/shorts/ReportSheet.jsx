import React, { useState } from "react";
import { Loader2, ShieldAlert } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { REPORT_REASONS, shortsCall } from "@/lib/shorts";

// Reporting: every video can be reported and nothing is auto-removed. Reports
// land in the admin queue; copyright and underage reports are escalated.
export default function ReportSheet({ short, open, onClose }) {
  const [reason, setReason] = useState("");
  const [detail, setDetail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async () => {
    if (!reason || busy) return;
    setBusy(true);
    try {
      await shortsCall("reportShort", { short_id: short.id, reason, detail: detail.slice(0, 1000) });
      setDone(true);
    } finally {
      setBusy(false);
    }
  };

  const close = () => {
    onClose();
    setTimeout(() => {
      setReason("");
      setDetail("");
      setDone(false);
    }, 250);
  };

  return (
    <Sheet open={open} onOpenChange={(v) => !v && close()}>
      <SheetContent side="bottom" className="rounded-t-3xl border-white/10 bg-[#12121a] p-0 text-white">
        <SheetHeader className="border-b border-white/10 px-4 py-3">
          <SheetTitle className="flex items-center gap-2 text-sm font-bold text-white">
            <ShieldAlert className="h-4 w-4 text-fuchsia-300" /> Report this Short
          </SheetTitle>
        </SheetHeader>

        {done ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm font-semibold text-white/90">Report received</p>
            <p className="mt-1 text-xs text-white/60">A moderator reviews it. This doesn't remove the video automatically.</p>
            <button type="button" onClick={close} className="mt-5 min-h-[44px] rounded-full bg-white/10 px-5 text-sm font-semibold text-white">
              Close
            </button>
          </div>
        ) : (
          <div className="space-y-3 px-4 py-4">
            <div className="space-y-1.5">
              {REPORT_REASONS.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setReason(r.value)}
                  className={`flex min-h-[44px] w-full items-center rounded-2xl border px-4 text-left text-sm font-semibold transition ${
                    reason === r.value ? "border-fuchsia-400/70 bg-fuchsia-500/15 text-white" : "border-white/12 bg-white/5 text-white/80"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <textarea
              value={detail}
              onChange={(e) => setDetail(e.target.value.slice(0, 1000))}
              placeholder="Anything else the moderator should know (optional)"
              className="min-h-[76px] w-full rounded-2xl border border-white/12 bg-white/5 p-3 text-sm text-white placeholder:text-white/40 focus:border-fuchsia-400/60 focus:outline-none"
            />
            <button
              type="button"
              onClick={submit}
              disabled={!reason || busy}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-fuchsia-500 text-sm font-bold text-white disabled:opacity-40"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Submit report
            </button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}