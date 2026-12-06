// baddielink.me is the BaddieLink product's own front door. Its root is the
// link-in-bio homepage, never the BaddieReels landing or a username lookup.
const BADDIE_LINK_HOSTS = ["baddielink.me", "baddielink.base44.app"];

export function isBaddieLinkHost(hostname) {
  if (typeof window === "undefined" && !hostname) return false;
  const host = String(hostname || window.location.hostname || "")
    .toLowerCase()
    .replace(/^www\./, "");
  return BADDIE_LINK_HOSTS.includes(host);
}