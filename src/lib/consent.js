// The one place consent is read, saved and enforced in the browser.
// Everything optional reads from here: analytics calls, ad pixels and any
// third-party script the app adds later. No banner, no second store.

export const CONSENT_STORAGE_KEY = 'baddie_consent_v1';
export const VISITOR_STORAGE_KEY = 'baddie_visitor_id';
export const CONSENT_POLICY_VERSION = '2026-12-30';
export const CONSENT_CHANGED_EVENT = 'baddie:consent-changed';

export const CONSENT_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'pt', label: 'Português' },
  { code: 'ht', label: 'Kreyòl' },
];

export const DEFAULT_CONSENT = {
  necessary: true,
  analytics: false,
  advertising: false,
  choice: 'essentials_only',
  decided: false,
  policy_version: CONSENT_POLICY_VERSION,
  locale: 'en',
  updated_at: '',
};

// Cookies that belong to analytics or advertising tools, cleared on decline.
// Sign-in and platform cookies are never in this list.
const TRACKING_COOKIE_PREFIXES = [
  '_ga', '_gid', '_gat', '_gcl', '_fbp', '_fbc', '_hj', '_clck', '_clsk',
  '_uetsid', '_uetvid', '_ttp', '_pin_unauth', '__hstc', '__hssc', '__hssrc',
  'hubspotutk', 'mp_', 'ajs_', 'amplitude', 'intercom', 'personalization_id',
  'IDE', 'ANID', 'test_cookie',
];

export function readConsent() {
  if (typeof window === 'undefined') return { ...DEFAULT_CONSENT };
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONSENT };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_CONSENT,
      ...parsed,
      necessary: true,
      analytics: parsed?.analytics === true,
      advertising: parsed?.advertising === true,
      decided: parsed?.decided === true,
    };
  } catch (_e) {
    return { ...DEFAULT_CONSENT };
  }
}

export function writeConsent(consent) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(consent));
  } catch (_e) {
    // Storage blocked: the session keeps the in-memory decision.
  }
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT, { detail: consent }));
}

export function analyticsAllowed() {
  return readConsent().analytics === true;
}

export function advertisingAllowed() {
  return readConsent().advertising === true;
}

// A stable anonymous id so decisions from the same browser form one history.
export function ensureVisitorId() {
  if (typeof window === 'undefined') return '';
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && /^[A-Za-z0-9_-]{8,64}$/.test(existing)) return existing;
    const created = `v_${window.crypto?.randomUUID?.().replace(/-/g, '') || Math.random().toString(36).slice(2)}`;
    window.localStorage.setItem(VISITOR_STORAGE_KEY, created);
    return created;
  } catch (_e) {
    return '';
  }
}

// Google Consent Mode v2: all four keys on every load and every change, so any
// Google tag reads the visitor's real choice.
export function applyConsentMode(consent) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  const gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  gtag('consent', 'update', {
    analytics_storage: consent.analytics ? 'granted' : 'denied',
    ad_storage: consent.advertising ? 'granted' : 'denied',
    ad_user_data: consent.advertising ? 'granted' : 'denied',
    ad_personalization: consent.advertising ? 'granted' : 'denied',
  });
}

export function clearNonEssentialCookies() {
  if (typeof document === 'undefined') return;
  const host = window.location.hostname;
  const domains = ['', host, `.${host}`, `.${host.split('.').slice(-2).join('.')}`];
  const names = document.cookie.split(';').map((part) => part.split('=')[0].trim()).filter(Boolean);
  for (const name of names) {
    if (!TRACKING_COOKIE_PREFIXES.some((prefix) => name.startsWith(prefix))) continue;
    for (const domain of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain ? `; domain=${domain}` : ''}`;
    }
  }
}

// Any third-party script the app adds later goes through this, so it cannot
// load before its category is granted. A withdrawn category removes it again.
export function loadConsentScript(category, src, attrs = {}) {
  if (typeof document === 'undefined') return null;
  const allowed = category === 'advertising' ? advertisingAllowed() : analyticsAllowed();
  if (!allowed) return null;
  const selector = `script[data-consent-src="${src}"]`;
  const existing = document.querySelector(selector);
  if (existing) return existing;
  const script = document.createElement('script');
  script.src = src;
  script.async = true;
  script.dataset.consentCategory = category;
  script.dataset.consentSrc = src;
  Object.entries(attrs).forEach(([key, value]) => script.setAttribute(key, String(value)));
  document.head.appendChild(script);
  return script;
}

export function unloadDeniedScripts(consent) {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('script[data-consent-category]').forEach((node) => {
    const category = node.getAttribute('data-consent-category');
    const allowed = category === 'advertising' ? consent.advertising : consent.analytics;
    if (!allowed) node.remove();
  });
}

export function buildDecision({ analytics, advertising, choice, locale }) {
  const withdraw = choice === 'withdraw';
  const next = {
    ...DEFAULT_CONSENT,
    necessary: true,
    analytics: withdraw ? false : analytics === true,
    advertising: withdraw ? false : advertising === true,
    decided: true,
    locale: locale || readConsent().locale || 'en',
    policy_version: CONSENT_POLICY_VERSION,
    updated_at: new Date().toISOString(),
  };
  if (withdraw) next.choice = 'withdraw';
  else if (next.analytics && next.advertising) next.choice = 'accept_all';
  else if (!next.analytics && !next.advertising) next.choice = 'essentials_only';
  else next.choice = 'custom';
  return next;
}