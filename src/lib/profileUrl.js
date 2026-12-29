// Centralized canonical profile URL helper.
// All app-generated public profile URLs must use this base.
// Canonical domain: https://baddie.id — one host for every profile link,
// share URL, card tap and QR code.
export const PROFILE_BASE_URL = "https://baddie.id";

// The canonical creator profile route. /:username still resolves to the same
// profile for cards and QR codes printed before the /profile/ route existed.
export function profileUrl(username) {
  return `${PROFILE_BASE_URL}/profile/${encodeURIComponent(username || "")}`;
}

// Expanded BaddiePage for the same member record. Stable and unique per member:
// the username is unchanged, so an existing link-in-bio member keeps one handle
// across both views.
export function baddiePageUrl(username) {
  return `${PROFILE_BASE_URL}/page/${encodeURIComponent(username || "")}`;
}

// Paid product: permanent tap/QR address.
export function cardTapUrl(cardCode) {
  return `${PROFILE_BASE_URL}/t/${encodeURIComponent(cardCode || "")}`;
}

// Free giveaway product: the activation page printed on the card.
export function freeCardUrl(cardCode) {
  return `${PROFILE_BASE_URL}/d/${encodeURIComponent(cardCode || "")}`;
}