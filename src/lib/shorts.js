import { base44 } from "@/api/base44Client";

// Client helpers for BaddieVibes. Every value that matters (access, limits,
// eligibility) comes from the backend — nothing here decides permissions.

// Reserved for a future native app shell: the BaddieVibes tab belongs in the bottom
// navigation. No native app is built here — this is a placement reservation only.
export const RESERVED_NATIVE_TAB = { id: "shorts", label: "BaddieVibes", placement: "bottom-nav", status: "reserved" };

export const REPORT_REASONS = [
  { value: "sexual_content", label: "Sexual content" },
  { value: "harassment", label: "Harassment or bullying" },
  { value: "violence", label: "Violence" },
  { value: "hate", label: "Hate speech" },
  { value: "spam_scam", label: "Spam or scam" },
  { value: "copyright", label: "Copyright" },
  { value: "impersonation", label: "Impersonation" },
  { value: "underage_safety", label: "Underage safety" },
  { value: "other", label: "Something else" },
];

export const GATE_COPY = {
  not_signed_in: {
    title: "Sign in to watch BaddieVibes",
    body: "BaddieVibes is part of your BaddieLink account.",
  },
  shorts_disabled: {
    title: "BaddieVibes video uploads aren't live yet",
    body: "Uploads are switched off while the safety and moderation setup is completed.",
  },
  age_assurance_required: {
    title: "Adult eligibility is required",
    body: "BaddieVibes uploads need an approved adult eligibility check. Self-attesting \u201cI am 18\u201d isn't enough, so access stays closed until that check is in place.",
  },
  limited_testing: {
    title: "Limited testing only",
    body: "BaddieVibes uploads are restricted to authorized test accounts until the public launch gates are cleared.",
  },
  teen_environment_blocked: {
    title: "Not available on this account",
    body: "This experience isn't available on teen-flagged accounts.",
  },
  account_banned: { title: "This account can't use BaddieVibes", body: "Access was removed after a moderation decision." },
  account_suspended: { title: "BaddieVibes access is suspended", body: "Access returns automatically when the suspension ends." },
};

export function gateCopy(reason) {
  return GATE_COPY[reason] || {
    title: "BaddieVibes isn't available right now",
    body: "Your account can't view BaddieVibes at the moment.",
  };
}

export function shortShareUrl(code) {
  if (typeof window === "undefined") return `/short/${code}`;
  return `${window.location.origin}/short/${code}`;
}

export function shortCaptionText(short) {
  return short?.caption ? `${short.caption} · BaddieVibes` : "Watch this on BaddieVibes";
}

export function formatCount(value) {
  const n = Number(value || 0);
  if (n < 1000) return `${n}`;
  if (n < 1000000) return `${(n / 1000).toFixed(n < 10000 ? 1 : 0)}K`;
  return `${(n / 1000000).toFixed(1)}M`;
}

export async function shortsCall(fn, payload = {}) {
  const res = await base44.functions.invoke(fn, payload);
  return res?.data ?? res;
}

export function deviceType() {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w <= 640) return "mobile";
  if (w <= 1024) return "tablet";
  return "desktop";
}