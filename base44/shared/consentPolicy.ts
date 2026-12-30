// Shared consent policy for the banner, the Privacy Center and the admin
// consent records. One version string and one normaliser, so a stored decision
// always means the same thing wherever it is read.

export const CONSENT_POLICY_VERSION = '2026-12-30';

// Optional categories only. Essential storage is not a choice.
export const CONSENT_CATEGORIES = ['analytics', 'advertising'];

export function asArray(res) {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.items)) return res.items;
  return [];
}

// A decision is derived from the two optional categories, never trusted from
// the caller: a client cannot claim "accept_all" while both toggles are off.
export function deriveChoice(analytics, advertising) {
  if (analytics && advertising) return 'accept_all';
  if (!analytics && !advertising) return 'essentials_only';
  return 'custom';
}

export function normalizeDecision(input) {
  const analytics = input?.analytics === true;
  const advertising = input?.advertising === true;
  const withdraw = input?.choice === 'withdraw';
  return {
    analytics: withdraw ? false : analytics,
    advertising: withdraw ? false : advertising,
    choice: withdraw ? 'withdraw' : deriveChoice(analytics, advertising),
  };
}

export function sanitizeVisitorId(value) {
  const id = String(value || '').trim();
  return /^[A-Za-z0-9_-]{8,64}$/.test(id) ? id : '';
}

export function sanitizePage(value) {
  const page = String(value || '').split('?')[0].split('#')[0].trim();
  return page.slice(0, 200);
}

export function sanitizeLocale(value) {
  const locale = String(value || '').trim().toLowerCase();
  return /^[a-z]{2}(-[a-z]{2})?$/.test(locale) ? locale.slice(0, 8) : 'en';
}

export function sanitizeSource(value) {
  const source = String(value || '').trim();
  return ['banner', 'customize', 'privacy_center'].includes(source) ? source : 'banner';
}

// SHA-256 hex digest, used for the emailed confirmation token.
export async function sha256Hex(value) {
  const bytes = new TextEncoder().encode(String(value));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const DELETION_GRACE_DAYS = 14;

// What survives a completed deletion, stated to the member before they confirm.
export const DELETION_RETENTION_NOTE =
  'We remove your profile, links, videos, messages, contacts, bookings and account details. Payment and tax records are kept because the law requires them, and the consent log proving the privacy choices you made is kept as legal evidence. Any card you hold is set to inactive so it can be reissued.';