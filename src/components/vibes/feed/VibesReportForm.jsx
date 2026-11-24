import React, { useState } from "react";
import { Flag, Loader2 } from "lucide-react";
import { reelCall } from "@/lib/reels";

const REASONS = [
  { value: "inappropriate", label: "Inappropriate content" },
  { value: "harassment", label: "Harassment" },
  { value: "spam", label: "Spam/Scam" },
  { value: "copyright", label: "Copyright" },
  { value: "other", label: "Other" },
];

export default function VibesReportForm({ vibe, onClose }) {
  const [reason, setReason] = useState("");
  const [detail, setDetail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    if (!reason || busy) return;
    setBusy(true);
    setError('');
    try {
      const res = await reelCall("reportVibe", { vibe_id: vibe.id, reason, detail });
      if (res?.error) throw new Error(res.error);
      setDone(true);
      setTimeout(onClose, 1600);
    } catch (error) {
      setError(error?.response?.data?.error || 'Your report could not be submitted. Please try again.');
      setBusy(false);
    }
  };
  if (done) return <div className="py-8 text-center"><Flag className="mx-auto h-8 w-8 text-vibes-pink" /><p className="mt-3 text-sm text-vibes-paper/80">Thank you. Our team will review this vibe.</p></div>;
  return <form onSubmit={submit} className="space-y-4 py-4">
    <p className="text-sm text-vibes-paper/70">Help us keep Baddie Reels safe. Reports are reviewed by our moderation team and are never shown publicly.</p>
    <fieldset className="space-y-2">
      {REASONS.map((r) => <label key={r.value} className="flex items-center gap-3 rounded-xl border border-vibes-paper/15 bg-vibes-black/40 px-4 py-3 cursor-pointer">
        <input type="radio" name="reason" value={r.value} checked={reason === r.value} onChange={() => setReason(r.value)} className="h-4 w-4 accent-fuchsia-500" />
        <span className="text-sm text-vibes-paper">{r.label}</span>
      </label>)}
    </fieldset>
    <textarea value={detail} onChange={(e) => setDetail(e.target.value)} maxLength={500} placeholder="Optional details" className="min-h-[80px] w-full rounded-xl border border-vibes-paper/15 bg-vibes-black px-3 py-2 text-sm text-vibes-paper placeholder:text-vibes-paper/35" />
    {error && <p role="alert" className="text-sm text-vibes-pink">{error}</p>}
    <button type="submit" disabled={!reason || busy} className="vf-primary w-full">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Flag className="h-4 w-4" /> Submit report</>}</button>
  </form>;
}