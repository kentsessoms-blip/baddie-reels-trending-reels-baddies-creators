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
  if (!url.searchParams.has("create")) return;
  url.searchParams.delete("create");
  window.history.replaceState({}, "", url.pathname + url.search + url.hash);
}