import React, { useMemo, useState } from "react";
import { CalendarClock, Loader2, X } from "lucide-react";

const pad = (value) => String(value).padStart(2, "0");

/** A local date as the value a datetime-local input understands. */
const toInputValue = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;

const inDays = (days, hour) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
};

export const formatSchedule = (value) => {
  try {
    return new Date(value).toLocaleString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return value;
  }
};

// Picking when a vibe should go to the public feed: a chosen date and time, or
// one of the quick presets. The chosen instant is always shown in the member's
// own timezone and stored as UTC by the server.
export default function VibeSchedulePanel({ initialValue = "", saving = false, onSave, onCancelSchedule, onClose }) {
  const [value, setValue] = useState(initialValue ? toInputValue(new Date(initialValue)) : "");
  const [error, setError] = useState("");

  const presets = useMemo(() => [
    { label: "Tonight, 7pm", date: inDays(0, 19) },
    { label: "Tomorrow, 9am", date: inDays(1, 9) },
    { label: "In 3 days", date: inDays(3, 9) },
    { label: "Next week", date: inDays(7, 9) },
  ], []);

  const timezone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    } catch {
      return "";
    }
  }, []);

  const submit = (event) => {
    event.preventDefault();
    if (!value) {
      setError("Choose a date and time first.");
      return;
    }
    const when = new Date(value);
    if (!Number.isFinite(when.getTime())) {
      setError("That date and time isn't valid.");
      return;
    }
    if (when.getTime() < Date.now() + 60 * 1000) {
      setError("Pick a time at least a minute from now.");
      return;
    }
    setError("");
    onSave(when.toISOString());
  };

  return <form onSubmit={submit} className="mt-2 rounded-2xl border border-sky-400/30 bg-sky-500/[0.07] p-3">
    <p className="flex items-center gap-1.5 text-xs font-bold text-sky-100">
      <CalendarClock className="h-4 w-4" aria-hidden="true" /> Schedule this vibe
    </p>
    <p className="mt-1 text-[11px] leading-relaxed text-white/60">
      It goes to the Baddie Reels feed at the time you pick{timezone ? ` (${timezone})` : ""}, through the same review as any submission.
    </p>

    <div className="mt-2 flex flex-wrap gap-1.5">
      {presets.map((preset) => <button
        key={preset.label}
        type="button"
        onClick={() => { setValue(toInputValue(preset.date)); setError(""); }}
        className="min-h-9 rounded-full border border-white/20 px-3 text-[11px] font-semibold text-white/80 transition hover:bg-white/10"
      >
        {preset.label}
      </button>)}
    </div>

    <label className="mt-3 block">
      <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/50">Date and time</span>
      <input
        type="datetime-local"
        value={value}
        min={toInputValue(new Date(Date.now() + 60 * 1000))}
        onChange={(event) => { setValue(event.target.value); setError(""); }}
        className="mt-1 min-h-11 w-full rounded-xl border border-white/20 bg-black/40 px-3 text-sm text-white outline-none"
      />
    </label>

    {error && <p role="alert" className="mt-2 text-[11px] font-semibold text-rose-300">{error}</p>}

    <div className="mt-3 flex flex-wrap gap-2">
      <button type="submit" disabled={saving} className="inline-flex min-h-11 items-center justify-center rounded-full bg-sky-400 px-4 text-xs font-bold text-sky-950 disabled:opacity-60">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : "Save schedule"}
      </button>
      {onCancelSchedule && <button type="button" disabled={saving} onClick={onCancelSchedule} className="inline-flex min-h-11 items-center rounded-full border border-rose-400/40 px-4 text-xs font-bold text-rose-200">
        Cancel schedule
      </button>}
      <button type="button" disabled={saving} onClick={onClose} aria-label="Close schedule" className="grid min-h-11 w-11 place-items-center rounded-full border border-white/20 text-white/60">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  </form>;
}