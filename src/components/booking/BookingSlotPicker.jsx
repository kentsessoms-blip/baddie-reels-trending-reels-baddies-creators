import React from "react";
import { formatDayLabel, formatTime } from "@/lib/booking";

// Date chips plus the open times for the chosen day. Times are shown in the
// creator's timezone, the same zone the server validated the slot in.
export default function BookingSlotPicker({ days, day, slot, timezone, dark = true, theme = "#ec4899", onDay, onSlot }) {
  const current = days.find((entry) => entry.date === day) || days[0];
  const idle = dark
    ? "border-white/15 bg-white/[0.06] text-white/70 hover:border-white/30"
    : "border-black/10 bg-white text-neutral-600 hover:border-black/25";

  return (
    <div className="mt-4">
      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Available dates">
        {days.map((entry) => {
          const active = entry.date === current?.date;
          return (
            <button
              key={entry.date}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onDay(entry.date)}
              className={`shrink-0 rounded-xl border px-3 py-2 text-xs font-bold transition ${active ? "bg-transparent" : idle}`}
              style={active ? { borderColor: theme, color: theme } : undefined}
            >
              {formatDayLabel(entry.date)}
            </button>
          );
        })}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {(current?.slots || []).map((iso) => {
          const active = iso === slot;
          return (
            <button
              key={iso}
              type="button"
              aria-pressed={active}
              onClick={() => onSlot(iso)}
              className={`rounded-xl border px-2 py-2 text-xs font-semibold transition ${active ? "text-white" : idle}`}
              style={active ? { background: theme, borderColor: theme } : undefined}
            >
              {formatTime(iso, timezone)}
            </button>
          );
        })}
      </div>
    </div>
  );
}