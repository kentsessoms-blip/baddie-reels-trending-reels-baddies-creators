// A page's canonical address is decided by what the page is, not by the host
// that served the request: reels pages always point at baddiereels.tv, every
// BaddieLink page at baddie.id. The one exception is the BaddieTrucker page
// system, which owns its own domain. No host ever emits a base44.app canonical.
import { isTruckerHost, TRUCKER_PATHS, TRUCKER_SITE } from "@/lib/truckerHost";

export const REELS_SITE = "https://baddiereels.tv";
export const LINKS_SITE = "https://baddie.id";

// "/" and its reels sections. Everything else is the BaddieLink surface.
const REELS_PATHS = new Set([
  "/",
  "/reels",
  "/baddiereels",
  "/reels-tv",
  "/reels-tv/plans",
  "/reels-tv/places",
]);

export function isReelsPath(pathname) {
  const path = String(pathname || "/").toLowerCase().replace(/\/+$/, "") || "/";
  // Creator pages live under /reels-tv/creator/… and belong to the reels site.
  return REELS_PATHS.has(path) || path.startsWith("/reels-tv/");
}

export function canonicalFor(pathname) {
  const path = String(pathname || "/").replace(/\/+$/, "") || "/";
  // Served on the trucker domain, the trucker page system canonicalises to that
  // domain instead of claiming to be the reels site or a BaddieLink page.
  if (TRUCKER_PATHS.has(path) && isTruckerHost()) return `${TRUCKER_SITE}${path}`;
  return `${isReelsPath(path) ? REELS_SITE : LINKS_SITE}${path}`;
}