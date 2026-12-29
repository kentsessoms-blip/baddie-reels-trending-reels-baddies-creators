// Centralized canonical public URL helpers — server-side only.
// ONE canonical domain for every printed link, QR code and profile URL.
export const APP_BASE_URL = "https://baddie.id";
export const PROFILE_BASE_URL = APP_BASE_URL;

// One canonical creator profile route. A BaddieTap scan lands here, on the same
// profile a reel card opens. /:username remains a working legacy alias.
export function canonicalProfileUrl(username: string): string {
  return `${APP_BASE_URL}/profile/${encodeURIComponent(username)}`;
}

// Permanent tap/QR address for a paid product.
export function cardTapUrl(cardCode: string): string {
  return `${APP_BASE_URL}/t/${encodeURIComponent(cardCode)}`;
}

// Free giveaway products print this address instead: it is the activation page
// that claims the card, and it keeps working until the card is claimed.
export function freeCardUrl(cardCode: string): string {
  return `${APP_BASE_URL}/d/${encodeURIComponent(cardCode)}`;
}

// Where a claimed free card sends a member who has no profile yet.
export function profileSetupUrl(): string {
  return `${APP_BASE_URL}/onboarding`;
}