// Centralized canonical profile URL helpers — server-side only.
// All app-generated public profile URLs must use this base.
// Canonical domain: https://www.baddielink.me (Kent's confirmed brand domain).
export const PROFILE_BASE_URL = "https://www.baddielink.me";

// One canonical creator profile route. A BaddieTap scan lands here, on the same
// profile a reel card opens. /:username remains a working legacy alias.
export function canonicalProfileUrl(username: string): string {
  return `${PROFILE_BASE_URL}/profile/${encodeURIComponent(username)}`;
}

export function cardTapUrl(cardCode: string): string {
  return `${PROFILE_BASE_URL}/t/${encodeURIComponent(cardCode)}`;
}