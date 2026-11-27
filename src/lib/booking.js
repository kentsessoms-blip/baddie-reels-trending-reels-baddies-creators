// Shared formatting for the in-app booking surface. Pure helpers only: the
// availability math itself lives on the server (base44/shared/booking.ts), so a
// visitor can never compute a slot the server would not accept.

export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const SESSION_LENGTHS = [15, 30, 45, 60, 90];

const FALLBACK_TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Toronto",
  "America/Sao_Paulo",
  "Europe/London",
  "Europe/Paris",
  "Africa/Lagos",
  "Africa/Nairobi",
  "Africa/Johannesburg",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Tokyo",
  "Australia/Sydney",
  "Pacific/Auckland",
];

// Always seven rows, so the editor never has to invent a missing weekday.
export function normalizeWeekly(weekly) {
  const list = Array.isArray(weekly) ? weekly : [];
  return DAY_NAMES.map((_, day) => {
    const found = list.find((entry) => Number(entry?.day) === day);
    return {
      day,
      open: found?.open === true,
      start: found?.start || "09:00",
      end: found?.end || "17:00",
    };
  });
}

export function browserTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "America/New_York";
  } catch {
    return "America/New_York";
  }
}

export function timezoneList() {
  try {
    const zones = Intl.supportedValuesOf("timeZone");
    return Array.isArray(zones) && zones.length ? zones : FALLBACK_TIMEZONES;
  } catch {
    return FALLBACK_TIMEZONES;
  }
}

// A calendar date key, formatted without shifting it into another day.
export function formatDayLabel(dateKey) {
  if (!dateKey) return "";
  return new Date(`${dateKey}T12:00:00Z`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function formatTime(iso, timezone) {
  const date = new Date(iso);
  try {
    return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: timezone });
  } catch {
    return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }
}

export function formatDateTime(iso, timezone) {
  const date = new Date(iso);
  const options = { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" };
  try {
    return date.toLocaleString("en-US", { ...options, timeZone: timezone });
  } catch {
    return date.toLocaleString("en-US", options);
  }
}

export function timezoneLabel(timezone) {
  return String(timezone || "").replace(/_/g, " ");
}