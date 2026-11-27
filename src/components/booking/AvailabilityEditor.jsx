import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/use-toast";
import { Loader2, Plus, X } from "lucide-react";
import { DAY_NAMES, SESSION_LENGTHS, browserTimezone, normalizeWeekly, timezoneList } from "@/lib/booking";

const FIELD =
  "w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-fuchsia-400/60";
const LABEL = "text-[11px] font-bold uppercase tracking-[0.14em] text-white/45";

function initialForm(availability) {
  return {
    enabled: availability?.enabled === true,
    session_title: availability?.session_title || "Session",
    session_minutes: availability?.session_minutes || 30,
    buffer_minutes: availability?.buffer_minutes ?? 10,
    lead_hours: availability?.lead_hours ?? 12,
    horizon_days: availability?.horizon_days || 30,
    timezone: availability?.timezone || browserTimezone(),
    weekly: normalizeWeekly(availability?.weekly),
    blocked_dates: Array.isArray(availability?.blocked_dates) ? availability.blocked_dates : [],
    instructions: availability?.instructions || "",
  };
}

// The creator's own schedule: weekly opening hours, session length, notice and
// blocked dates. Saving here is what makes the booking section appear.
export default function AvailabilityEditor({ profile, availability, onSaved }) {
  const [form, setForm] = useState(() => initialForm(availability));
  const [saving, setSaving] = useState(false);
  const [blockDate, setBlockDate] = useState("");
  const zones = timezoneList();

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const setDay = (day, patch) =>
    setForm((current) => ({
      ...current,
      weekly: current.weekly.map((entry) => (entry.day === day ? { ...entry, ...patch } : entry)),
    }));

  const addBlockedDate = () => {
    if (!blockDate || form.blocked_dates.includes(blockDate)) return;
    set("blocked_dates", [...form.blocked_dates, blockDate].sort());
    setBlockDate("");
  };

  const save = async () => {
    setSaving(true);
    try {
      const payload = {
        profile_id: profile.id,
        owner_id: profile.created_by_id,
        ...form,
        session_minutes: Number(form.session_minutes),
        buffer_minutes: Number(form.buffer_minutes),
        lead_hours: Number(form.lead_hours),
        horizon_days: Number(form.horizon_days),
      };
      const saved = availability?.id
        ? await base44.entities.BookingAvailability.update(availability.id, payload)
        : await base44.entities.BookingAvailability.create(payload);
      onSaved(saved);
      toast({
        title: form.enabled ? "Booking is live" : "Availability saved",
        description: form.enabled
          ? "Members can now book an open slot from your profile."
          : "Turn booking on when you're ready to take sessions.",
      });
    } catch (error) {
      toast({ title: "Could not save availability", description: error.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white">Your availability</h2>
          <p className="mt-1 text-xs text-white/50">Bookings are confirmed the moment someone picks an open slot.</p>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold text-white/80">
          <Switch checked={form.enabled} onCheckedChange={(value) => set("enabled", value)} aria-label="Accept bookings" />
          {form.enabled ? "Booking on" : "Booking off"}
        </label>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className={LABEL}>Session name</span>
          <input className={`${FIELD} mt-1`} value={form.session_title} maxLength={80} onChange={(event) => set("session_title", event.target.value)} placeholder="Consultation" />
        </label>
        <label className="block">
          <span className={LABEL}>Length</span>
          <select className={`${FIELD} mt-1`} value={form.session_minutes} onChange={(event) => set("session_minutes", Number(event.target.value))}>
            {SESSION_LENGTHS.map((length) => <option key={length} value={length} className="bg-neutral-900">{length} minutes</option>)}
          </select>
        </label>
        <label className="block">
          <span className={LABEL}>Buffer between sessions</span>
          <select className={`${FIELD} mt-1`} value={form.buffer_minutes} onChange={(event) => set("buffer_minutes", Number(event.target.value))}>
            {[0, 5, 10, 15, 30].map((value) => <option key={value} value={value} className="bg-neutral-900">{value} minutes</option>)}
          </select>
        </label>
        <label className="block">
          <span className={LABEL}>Timezone</span>
          <select className={`${FIELD} mt-1`} value={form.timezone} onChange={(event) => set("timezone", event.target.value)}>
            {zones.map((zone) => <option key={zone} value={zone} className="bg-neutral-900">{zone.replace(/_/g, " ")}</option>)}
          </select>
        </label>
        <label className="block">
          <span className={LABEL}>Minimum notice (hours)</span>
          <input type="number" min="0" max="336" className={`${FIELD} mt-1`} value={form.lead_hours} onChange={(event) => set("lead_hours", event.target.value)} />
        </label>
        <label className="block">
          <span className={LABEL}>Book up to (days ahead)</span>
          <input type="number" min="1" max="90" className={`${FIELD} mt-1`} value={form.horizon_days} onChange={(event) => set("horizon_days", event.target.value)} />
        </label>
      </div>

      <label className="mt-3 block">
        <span className={LABEL}>Note on the booking form</span>
        <input className={`${FIELD} mt-1`} value={form.instructions} maxLength={240} onChange={(event) => set("instructions", event.target.value)} placeholder="What to bring, where to meet, or how the session runs" />
      </label>

      <div className="mt-5">
        <p className={LABEL}>Weekly hours</p>
        <div className="mt-2 space-y-2">
          {form.weekly.map((entry) => (
            <div key={entry.day} className="flex flex-wrap items-center gap-2 rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2">
              <span className="w-24 shrink-0 text-sm font-semibold text-white/80">{DAY_NAMES[entry.day]}</span>
              <Switch checked={entry.open} onCheckedChange={(value) => setDay(entry.day, { open: value })} aria-label={`Open on ${DAY_NAMES[entry.day]}`} />
              <input type="time" className="rounded-lg border border-white/15 bg-white/5 px-2 py-1.5 text-xs text-white" value={entry.start} disabled={!entry.open} onChange={(event) => setDay(entry.day, { start: event.target.value })} aria-label={`${DAY_NAMES[entry.day]} start`} />
              <span className="text-xs text-white/40">to</span>
              <input type="time" className="rounded-lg border border-white/15 bg-white/5 px-2 py-1.5 text-xs text-white" value={entry.end} disabled={!entry.open} onChange={(event) => setDay(entry.day, { end: event.target.value })} aria-label={`${DAY_NAMES[entry.day]} end`} />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <p className={LABEL}>Blocked dates</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <input type="date" className="rounded-lg border border-white/15 bg-white/5 px-2 py-1.5 text-xs text-white" value={blockDate} onChange={(event) => setBlockDate(event.target.value)} aria-label="Date to block" />
          <Button type="button" size="sm" variant="outline" onClick={addBlockedDate} className="border-white/15 bg-transparent text-white hover:bg-white/10">
            <Plus className="mr-1 h-3.5 w-3.5" /> Block date
          </Button>
        </div>
        {form.blocked_dates.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {form.blocked_dates.map((date) => (
              <span key={date} className="flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-xs text-white/70">
                {date}
                <button type="button" aria-label={`Unblock ${date}`} onClick={() => set("blocked_dates", form.blocked_dates.filter((entry) => entry !== date))}>
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <Button onClick={save} disabled={saving} className="mt-5 w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white hover:opacity-90">
        {saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…</> : "Save availability"}
      </Button>
    </section>
  );
}