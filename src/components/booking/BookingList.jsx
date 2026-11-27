import React from "react";
import { Loader2 } from "lucide-react";
import { formatDateTime, timezoneLabel } from "@/lib/booking";

const STATUS_STYLE = {
  confirmed: "bg-emerald-500/15 text-emerald-300",
  canceled: "bg-rose-500/15 text-rose-300",
  completed: "bg-white/10 text-white/60",
};

function BookingRow({ booking, timezone, onAction, busy }) {
  const open = booking.status === "confirmed";
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-bold text-white">{formatDateTime(booking.starts_at, timezone)}</p>
          <p className="mt-0.5 text-xs text-white/50">{timezoneLabel(timezone)}</p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${STATUS_STYLE[booking.status] || STATUS_STYLE.completed}`}>
          {booking.status}
        </span>
      </div>
      <p className="mt-2 text-sm text-white/85">{booking.name}</p>
      <a href={`mailto:${booking.email}`} className="text-xs text-fuchsia-300 underline">{booking.email}</a>
      {booking.note && <p className="mt-1.5 text-xs leading-relaxed text-white/55">{booking.note}</p>}
      {open && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => onAction(booking, "complete")}
            className="rounded-lg border border-emerald-400/40 px-3 py-1.5 text-xs font-bold text-emerald-300 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Mark done"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onAction(booking, "cancel")}
            className="rounded-lg border border-rose-400/40 px-3 py-1.5 text-xs font-bold text-rose-300 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

export default function BookingList({ bookings, timezone, onAction, busyId }) {
  const now = Date.now();
  const isUpcoming = (booking) => booking.status === "confirmed" && new Date(booking.starts_at).getTime() >= now - 60 * 60 * 1000;
  const upcoming = bookings.filter(isUpcoming).sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at));
  const history = bookings.filter((booking) => !isUpcoming(booking)).sort((a, b) => new Date(b.starts_at) - new Date(a.starts_at)).slice(0, 25);

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <h2 className="text-base font-bold text-white">Booked sessions</h2>
      <p className="mt-1 text-xs text-white/50">Confirmed bookings from your profile appear here immediately.</p>

      <div className="mt-4 space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/40">Upcoming</p>
        {upcoming.length === 0 && <p className="text-xs text-white/45">Nothing booked yet.</p>}
        {upcoming.map((booking) => (
          <BookingRow key={booking.id} booking={booking} timezone={timezone} onAction={onAction} busy={busyId === booking.id} />
        ))}
      </div>

      {history.length > 0 && (
        <div className="mt-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/40">Past and canceled</p>
          {history.map((booking) => (
            <BookingRow key={booking.id} booking={booking} timezone={timezone} onAction={onAction} busy={busyId === booking.id} />
          ))}
        </div>
      )}
    </section>
  );
}