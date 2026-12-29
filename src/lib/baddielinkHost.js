// BaddieLink's front door. Its root is the link-in-bio homepage — on
// baddielink.me, on baddie.id, in the builder preview and on any other host
// attached to this app. Only the dedicated Reels/Vibes brand domains keep the
// BaddieReels front door, and the BaddieTrucker domains are handled separately.
const BADDIE_LINK_HOSTS = ["baddielink.me", "baddielink.base44.app"];
const REELS_BRAND_HOSTS = ["baddiereels.tv", "baddiereels.com", "baddievibes.tv"];

function normalize(hostname) {
  if (typeof window === "undefined" && !hostname) return "";
  return String(hostname || window.location.hostname || "")
    .toLowerCase()
    .replace(/^www\./, "");
}

// baddielink.me is the BaddieLink product's own host. Its /:username routes
// resolve link-in-bio pages instead of creator profiles.
export function isBaddieLinkHost(hostname) {
  const host = normalize(hostname);
  return BADDIE_LINK_HOSTS.includes(host) || /^checkpoint--6ab041b4a106539f0880807e--[a-f0-9]+\.base44\.app$/.test(host);
}

// Which hosts show the BaddieLink homepage at their root. The Reels brand
// domains keep their own feed home; the trucker domains are checked first by
// the router.
export function isBaddieHomeHost(hostname) {
  return !REELS_BRAND_HOSTS.includes(normalize(hostname));
}