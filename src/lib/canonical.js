// A page's canonical address is decided by what the page is, not by the host
// that served the request: reels pages always point at baddiereels.tv, every
// BaddieLink page at baddie.id. No host ever emits a base44.app canonical.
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
  return `${isReelsPath(path) ? REELS_SITE : LINKS_SITE}${path}`;
}