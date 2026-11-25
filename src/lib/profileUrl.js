// Centralized canonical profile URL helper.
// All app-generated public profile URLs must use this base.
// Canonical domain: https://baddie.id — one host for every profile link,
// share URL and canonical tag.
export const PROFILE_BASE_URL = "https://baddie.id";

export function profileUrl(username) {
  return `${PROFILE_BASE_URL}/${encodeURIComponent(username || "")}`;
}

// Expanded BaddiePage for the same member record. Stable and unique per member:
// the username is unchanged, so an existing link-in-bio member keeps one handle
// across both views.
export function baddiePageUrl(username) {
  return `${PROFILE_BASE_URL}/page/${encodeURIComponent(username || "")}`;
}

export function cardTapUrl(cardCode) {
  return `${PROFILE_BASE_URL}/t/${encodeURIComponent(cardCode || "")}`;
}