// Availability and slot math for in-app session booking.
//
// Pure functions only: the public slots endpoint and the booking write both use
// this module, so a visitor can never book a time the same rules would reject.
// A slot is a real UTC instant derived from the creator's local opening hours
// in their own IANA timezone, minus blocked dates, taken slots and buffers.

export const DEFAULT_TIMEZONE = "America/New_York";
export const ACTIVE_BOOKING_STATUSES = ["confirmed"];

export type WeeklyWindow = { day: number; open: boolean; start: string; end: string };
export type BusyBlock = { starts_at: string; duration_minutes?: number };

export function isValidTimezone(tz: string): boolean {
  if (!tz || typeof tz !== "string") return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

function partsInTz(date: Date, tz: string): Record<string, string> {
  const format = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const out: Record<string, string> = {};
  for (const part of format.formatToParts(date)) out[part.type] = part.value;
  return out;
}

function offsetMs(date: Date, tz: string): number {
  const p = partsInTz(date, tz);
  const asUtc = Date.UTC(
    Number(p.year),
    Number(p.month) - 1,
    Number(p.day),
    Number(p.hour) % 24,
    Number(p.minute),
    Number(p.second),
  );
  return asUtc - date.getTime();
}

// The UTC instant of a local wall-clock time in a timezone. Two passes settle
// the daylight-saving boundary where the first guess lands on the other side.
export function zonedToUtc(dateKey: string, time: string, tz: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  const [hours, minutes] = String(time || "00:00").split(":").map(Number);
  const guess = Date.UTC(year, month - 1, day, hours || 0, minutes || 0);
  let ms = guess - offsetMs(new Date(guess), tz);
  ms = guess - offsetMs(new Date(ms), tz);
  return new Date(ms);
}

export function dateKeyInTz(date: Date, tz: string): string {
  const p = partsInTz(date, tz);
  return `${p.year}-${p.month}-${p.day}`;
}

export function addDays(dateKey: string, days: number): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

function weekdayOf(dateKey: string): number {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

function minutesOf(value: string): number {
  const [hours, minutes] = String(value || "0:0").split(":").map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

function windowFor(weekly: WeeklyWindow[] = [], day: number): WeeklyWindow | null {
  const found = (Array.isArray(weekly) ? weekly : []).find((entry) => Number(entry?.day) === day);
  if (!found || found.open === false) return null;
  if (minutesOf(found.start) >= minutesOf(found.end)) return null;
  return found;
}

export type SlotDay = { date: string; slots: string[] };

export function buildSlotDays(options: {
  weekly?: WeeklyWindow[];
  blocked_dates?: string[];
  session_minutes?: number;
  buffer_minutes?: number;
  lead_hours?: number;
  horizon_days?: number;
  timezone?: string;
  busy?: BusyBlock[];
  now?: Date;
}): SlotDay[] {
  const tz = isValidTimezone(options.timezone || "") ? (options.timezone as string) : DEFAULT_TIMEZONE;
  const session = Math.min(Math.max(Number(options.session_minutes) || 30, 5), 240);
  const buffer = Math.min(Math.max(Number(options.buffer_minutes) || 0, 0), 120);
  const leadMs = Math.max(Number(options.lead_hours) || 0, 0) * 3600000;
  const horizon = Math.min(Math.max(Number(options.horizon_days) || 14, 1), 90);
  const now = options.now || new Date();
  const earliest = now.getTime() + leadMs;
  const blocked = new Set((Array.isArray(options.blocked_dates) ? options.blocked_dates : []).map(String));

  const busy = (Array.isArray(options.busy) ? options.busy : [])
    .map((block) => {
      const start = new Date(String(block?.starts_at)).getTime();
      if (!Number.isFinite(start)) return null;
      const length = Math.max(Number(block?.duration_minutes) || session, 5) * 60000;
      return { start, end: start + length };
    })
    .filter((entry): entry is { start: number; end: number } => entry !== null);

  const sessionMs = session * 60000;
  const bufferMs = buffer * 60000;
  const stepMs = sessionMs + bufferMs;
  const today = dateKeyInTz(now, tz);
  const days: SlotDay[] = [];

  for (let offset = 0; offset < horizon; offset += 1) {
    const date = addDays(today, offset);
    if (blocked.has(date)) continue;
    const window = windowFor(options.weekly, weekdayOf(date));
    if (!window) continue;

    const openMs = zonedToUtc(date, window.start, tz).getTime();
    const closeMs = zonedToUtc(date, window.end, tz).getTime();
    const slots: string[] = [];

    for (let start = openMs; start + sessionMs <= closeMs; start += stepMs) {
      if (start < earliest) continue;
      const end = start + sessionMs;
      const clashes = busy.some((block) => start < block.end + bufferMs && end + bufferMs > block.start);
      if (clashes) continue;
      slots.push(new Date(start).toISOString());
    }

    if (slots.length) days.push({ date, slots });
  }

  return days;
}

export function slotIsOpen(days: SlotDay[], iso: string): boolean {
  return days.some((day) => day.slots.includes(iso));
}