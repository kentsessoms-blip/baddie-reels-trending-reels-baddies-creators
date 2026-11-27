import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";
import { formatDateTime } from "@/lib/booking";

const ERRORS = {
  slot_taken: "That time was just booked. Pick another slot.",
  booking_closed: "This creator's booking is closed right now.",
  invalid_slot: "That time is no longer available.",
  invalid_email: "Add a valid email address.",
  missing_name: "Add your name.",
};

// Booking the chosen slot confirms it immediately, so the form only collects
// what the creator needs to run the session.
export default function BookingRequestForm({ profile, slot, timezone, dark = true, theme = "#ec4899", onBooked }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const field = dark
    ? "w-full rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none"
    : "w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-black/30 focus:outline-none";
  const muted = dark ? "text-white/55" : "text-neutral-500";

  const submit = async (event) => {
    event.preventDefault();
    if (!name.trim()) return setError(ERRORS.missing_name);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError(ERRORS.invalid_email);

    setError("");
    setSending(true);
    try {
      const response = await base44.functions.invoke("createBooking", {
        profile_id: profile.id,
        starts_at: slot,
        name: name.trim(),
        email: email.trim(),
        note: note.trim(),
      });
      const data = response.data || {};
      if (data.error) throw new Error(data.error);
      onBooked({ starts_at: data.starts_at || slot, email: email.trim() });
    } catch (err) {
      const code = err?.response?.data?.error || err?.message || "";
      setError(ERRORS[code] || "Could not book that time. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className={`mt-4 rounded-2xl border p-3 ${dark ? "border-white/12 bg-black/20" : "border-black/[0.07] bg-neutral-50"}`}>
      <p className={`text-xs font-bold ${dark ? "text-white" : "text-neutral-900"}`}>
        {formatDateTime(slot, timezone)}
      </p>
      <div className="mt-3 space-y-2">
        <input className={field} value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" aria-label="Your name" maxLength={80} />
        <input className={field} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" aria-label="Email" type="email" maxLength={160} />
        <textarea className={`${field} min-h-[64px] resize-y`} value={note} onChange={(event) => setNote(event.target.value)} placeholder="What's the session about? (optional)" aria-label="What's the session about" maxLength={500} />
      </div>
      {error && <p role="alert" className="mt-2 text-xs font-semibold text-rose-400">{error}</p>}
      <button
        type="submit"
        disabled={sending}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white transition disabled:opacity-60"
        style={{ background: theme }}
      >
        {sending ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Booking…</> : "Confirm booking"}
      </button>
      <p className={`mt-2 text-[11px] ${muted}`}>Your email is shared only with this creator.</p>
    </form>
  );
}