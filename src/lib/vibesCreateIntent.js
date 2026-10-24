// One canonical "start creating a BaddieVibe" intent for the whole app.
//
// /vibes?create=1 opens the EXISTING creation composer (VibesCreateSheet on the
// feed page, which owns the record/upload/Mux flow and the entitlement checks).
// Every "Create a Vibe" / "Create" entry point must point at this single intent
// — never at profile management (/dashboard), which is not a creation surface.

export const VIBES_CREATE_PATH = "/vibes?create=1";

// Logged-out visitors go through the existing sign-in flow first, with the
// composer as an allowlisted, same-origin return intent — so a successful
// authentication resumes creation instead of dropping them in their profile.
export const VIBES_CREATE_LOGIN_PATH = `/login?returnTo=${encodeURIComponent(VIBES_CREATE_PATH)}`;

export function vibesCreateHref(authenticated) {
  return authenticated ? VIBES_CREATE_PATH : VIBES_CREATE_LOGIN_PATH;
}

// Which mode the composer should open in. The composer itself is always the
// same component with the same gates, preview and explicit submit — a mode only
// picks which existing control starts expanded:
//   upload → the existing upload affordance (the member still picks the file)
//   record → the existing camera recorder
//   link   → the existing "Add vibe" link form (the composer's default)
export const VIBES_CREATE_ACTIONS = { upload: "upload", record: "record", link: "link" };

// Display order of the dashboard's creation shortcuts. Kept here with the modes
// so every entry point and its target stay in one place.
export const VIBES_CREATE_ACTION_ORDER = ["upload", "record", "link"];

// A value is only a mode if it is one of the three declared ones. The
// hasOwnProperty check matters: a bare object lookup would accept inherited keys
// such as "constructor" and build a nonsense destination from them.
export function normalizeVibesCreateAction(action) {
  return typeof action === "string" && Object.prototype.hasOwnProperty.call(VIBES_CREATE_ACTIONS, action) ? action : null;
}

// Canonical composer path for a mode. An unknown/missing mode falls back to the
// plain composer rather than inventing a destination.
export function vibesCreatePath(action) {
  const mode = normalizeVibesCreateAction(action);
  return mode ? `${VIBES_CREATE_PATH}&intent=${mode}` : VIBES_CREATE_PATH;
}

// Same rule as vibesCreateHref, for a specific mode: a logged-out visitor signs
// in first and resumes at that mode instead of losing it.
export function vibesCreateHrefFor(action, authenticated) {
  const path = vibesCreatePath(action);
  return authenticated ? path : `/login?returnTo=${encodeURIComponent(path)}`;
}

// Read the requested mode. Anything that isn't one of the three known modes is
// ignored, so a hand-edited URL can never reach an unintended composer state.
export function readVibesCreateAction(search) {
  const query = search ?? (typeof window === "undefined" ? "" : window.location.search);
  const params = new URLSearchParams(query);
  // A mode only ever travels with the create intent; a stray ?intent= is inert.
  if (params.get("create") !== "1") return null;
  return normalizeVibesCreateAction(params.get("intent"));
}

// Does this search string carry the one-shot create intent?
export function hasVibesCreateIntent(search) {
  const query = search ?? (typeof window === "undefined" ? "" : window.location.search);
  return new URLSearchParams(query).get("create") === "1";
}

// What should the /vibes page do with the intent on arrival? Kept pure so both
// the signed-in and signed-out branches are testable without rendering the page.
// "idle" no intent | "wait" auth still resolving | "open-composer" member
// creation | "redirect-login" sign in first, then resume at the composer.
export function resolveVibesCreateIntent({ user, isLoadingAuth, intent }) {
  if (!intent) return "idle";
  if (isLoadingAuth) return "wait";
  return user ? "open-composer" : "redirect-login";
}

// Consume the intent by stripping it from the address bar, so a refresh, a
// browser Back, or closing the composer can never reopen it (no duplicate
// draft/upload from merely landing on the page).
export function clearVibesCreateIntent() {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (!url.searchParams.has("create") && !url.searchParams.has("intent")) return;
  url.searchParams.delete("create");
  url.searchParams.delete("intent");
  window.history.replaceState({}, "", url.pathname + url.search + url.hash);
}