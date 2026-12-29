import { isBaddieLinkHost } from "../baddielinkHost.js";

// The public address of a creator's Links Page. On baddielink.me it is the
// bare handle; everywhere else it falls back to the app's own host.
export function linkPageUrl(username) {
  const handle = encodeURIComponent(username || "");
  const onLinkHost = typeof window !== "undefined" && (isBaddieLinkHost() || /(^|\.)baddielink\.me$/i.test(window.location.hostname));
  return onLinkHost ? `https://baddielink.me/${handle}` : `https://baddie.id/${handle}`;
}