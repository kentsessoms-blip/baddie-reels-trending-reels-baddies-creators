// Centralized canonical profile URL helper.
// All app-generated public profile URLs must use this base.
// Canonical domain: https://www.baddielink.me (Kent's confirmed brand domain).
export const PROFILE_BASE_URL = "https://www.baddielink.me";

export function profileUrl(username) {
  return `${PROFILE_BASE_URL}/${encodeURIComponent(username || "")}`;
}

export function cardTapUrl(cardCode) {
  return `${PROFILE_BASE_URL}/t/${encodeURIComponent(cardCode || "")}`;
}