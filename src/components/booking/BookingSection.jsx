import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { CalendarCheck, Clock } from "lucide-react";
import BookingSlotPicker from "@/components/booking/BookingSlotPicker";
import BookingRequestForm from "@/components/booking/BookingRequestForm";
import { formatDateTime, timezoneLabel } from "@/lib/booking";

// The public booking surface on a creator's profile. It stays invisible until
// the creator turns booking on, and every slot comes from the server.
export default function BookingSection({ profile, dark = true, theme = "#ec4899", framed = true, onAvailability }) {
  const [data, setData] = useState(null);
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("");
  const [booked, setBooked] = useState(null);

  useEffect(() => {
    let cancelled = false;
    base44.functions
      .invoke("getBookingAvailability", { profile_id: profile.id })
      .then((response) => {
        if (cancelled) return;
        const next = response.data || {};
        setData(next);
        onAvailability?.(!!next.enabled);
        setDay(next.days?.[0]?.date || "");
      })
      .catch(() => {
        if (!cancelled) setData({ enabled: false });
      });
    return () => {
      cancelled = true;
    };
  }, [profile.id, onAvailability]);

  if (!data?.enabled) return null;

  const muted = dark ? "text-white/55" : "text-neutral-500";
  const strong = dark ? "text-white" : "text-neutral-900";
  const frame = framed
    ? `mt-7 rounded-3xl border p-4 ${dark ? "border-white/10 bg-white/[0.05]" : "border-black/[0.07] bg-white shadow-sm"}`
    : "";

  return (
    <section id="booking" className={frame} aria-labelledby={`booking-${profile.id}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`text-[11px] font-bold uppercase tracking-[0.18em] ${muted}`}>Book a session</p>
          <h2 id={`booking-${profile.id}`} className={`mt-1 text-lg font-bold ${strong}`}>{data.session_title}</h2>
        </div>
        <span
          className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${dark ? "bg-white/10" : "bg-black/5"}`}
          style={{ color: theme }}
        >
          <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {data.session_minutes} min
        </span>
      </div>

      {data.instructions && <p className={`mt-2 text-xs leading-relaxed ${muted}`}>{data.instructions}</p>}

      {booked ? (
        <div className={`mt-4 rounded-2xl border p-4 ${dark ? "border-emerald-400/30 bg-emerald-500/10" : "border-emerald-300 bg-emerald-50"}`}>
          <p className={`flex items-center gap-2 text-sm font-bold ${dark ? "text-emerald-300" : "text-emerald-700"}`}>
            <CalendarCheck className="h-4 w-4" aria-hidden="true" /> You're booked
          </p>
          <p className={`mt-1 text-sm ${muted}`}>
            {formatDateTime(booked.starts_at, data.timezone)} · {timezoneLabel(data.timezone)}
          </p>
          <p className={`mt-1 text-xs ${muted}`}>This time is now reserved for you.</p>
          <button
            type="button"
            onClick={() => { setBooked(null); setSlot(""); }}
            className={`mt-3 text-xs font-bold underline ${strong}`}
          >
            Book another time
          </button>
        </div>
      ) : data.days?.length ? (
        <>
          <BookingSlotPicker
            days={data.days}
            day={day}
            slot={slot}
            timezone={data.timezone}
            dark={dark}
            theme={theme}
            onDay={(nextDay) => { setDay(nextDay); setSlot(""); }}
            onSlot={setSlot}
          />
          {slot && (
            <BookingRequestForm
              profile={profile}
              slot={slot}
              timezone={data.timezone}
              dark={dark}
              theme={theme}
              onBooked={setBooked}
            />
          )}
        </>
      ) : (
        <p className={`mt-4 text-sm ${muted}`}>No open times right now. Check back soon.</p>
      )}

      <p className={`mt-3 text-[11px] ${muted}`}>Times shown in {timezoneLabel(data.timezone)}.</p>
    </section>
  );
}