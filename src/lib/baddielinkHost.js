// baddielink.me is the BaddieLink product's own front door. Its root is the
// link-in-bio homepage, never the BaddieReels landing or a username lookup.
const BADDIE_LINK_HOSTS = ["baddielink.me", "baddielink.base44.app"];

// baddie.id is the main BaddieLink domain: its root is the BaddieLink homepage
// too, while its /:username routes keep resolving creator profiles (see
// LinksHostRoute), so the two host lists are deliberately separate.
const BADDIE_HOME_HOSTS = [...BADDIE_LINK_HOSTS, "baddie.id"];

function normalize(hostname) {
  if (typeof window === "undefined" && !hostname) return "";
  return String(hostname || window.location.hostname || "")
    .toLowerCase()
    .replace(/^www\./, "");
}

export function isBaddieLinkHost(hostname) {
  return BADDIE_LINK_HOSTS.includes(normalize(hostname));
}

export function isBaddieHomeHost(hostname) {
  return BADDIE_HOME_HOSTS.includes(normalize(hostname));
}