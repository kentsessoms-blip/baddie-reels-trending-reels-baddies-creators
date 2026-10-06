// Centralized canonical profile URL helpers — server-side only.
// All app-generated public profile URLs must use this base.
// Canonical domain: https://www.baddielink.me (Kent's confirmed brand domain).
export const PROFILE_BASE_URL = "https://www.baddielink.me";

export function canonicalProfileUrl(username: string): string {
  return `${PROFILE_BASE_URL}/${encodeURIComponent(username)}`;
}

export function cardTapUrl(cardCode: string): string {
  return `${PROFILE_BASE_URL}/t/${encodeURIComponent(cardCode)}`;
}