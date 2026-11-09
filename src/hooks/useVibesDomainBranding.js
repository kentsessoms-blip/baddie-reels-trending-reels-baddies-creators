import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// BaddieVibes carries its own identity on its own domain. The document ships
// with BaddieLink's defaults and the platform's SEO pass can re-inject them long
// after this app hydrates, so on the vibes host we re-assert the branding and
// keep watching the <head> instead of patching once.
//
// Everything here is gated on the request host: baddielink.me and every other
// host never enter this code path and keep their metadata exactly as it is.
const VIBES_HOST = "baddievibes.tv";

export const VIBES_ROOT_TITLE = "BaddieVibes | Short Videos, Reels & Baddie Creators";
export const VIBES_DESCRIPTION =
  "Watch, create and share short videos on BaddieVibes: reels and vibes from Baddie creators, trending creators and categories to explore.";

// A title or description carrying the other brand is the one thing that must
// never survive on this host.
const CARRIES_BADDIE_LINK = /baddie\s*link/i;

// Routes with their own honest vibes identity; everything else reads as the
// site title rather than inheriting BaddieLink's.
const ROUTE_TITLES = {
  "/": VIBES_ROOT_TITLE,
  "/vibes/welcome": "BaddieVibes | Your Vibe. Your Videos. Your World.",
};

export function isVibesHost() {
  if (typeof window === "undefined") return false;
  return window.location.hostname.toLowerCase().replace(/^www\./, "") === VIBES_HOST;
}

function preferredTitle(pathname) {
  const clean = String(pathname || "/").replace(/\/+$/, "") || "/";
  return ROUTE_TITLES[clean] || VIBES_ROOT_TITLE;
}

function setMeta(selector, attrName, key, content, { alwaysForce = false } = {}) {
  let node = document.querySelector(selector);
  if (!node) {
    node = document.createElement("meta");
    node.setAttribute(attrName, key);
    node.setAttribute("content", content);
    document.head.appendChild(node);
    return;
  }
  const current = node.getAttribute("content") || "";
  const stale = !current.trim() || CARRIES_BADDIE_LINK.test(current);
  if (alwaysForce || stale) {
    if (current !== content) node.setAttribute("content", content);
  }
}

/** Re-asserts BaddieVibes titles and social metadata for the given route. */
export function applyVibesBranding(pathname) {
  const wanted = preferredTitle(pathname);
  if (!document.title.trim() || CARRIES_BADDIE_LINK.test(document.title)) {
    document.title = wanted;
  }
  const siteTitle = document.title;

  setMeta('meta[property="og:title"]', "property", "og:title", siteTitle);
  setMeta('meta[name="twitter:title"]', "name", "twitter:title", siteTitle);
  setMeta('meta[name="description"]', "name", "description", VIBES_DESCRIPTION);
  setMeta('meta[property="og:description"]', "property", "og:description", VIBES_DESCRIPTION);
  setMeta('meta[name="twitter:description"]', "name", "twitter:description", VIBES_DESCRIPTION);

  // The site name belongs to the domain, not to a page.
  setMeta('meta[property="og:site_name"]', "property", "og:site_name", "BaddieVibes", { alwaysForce: true });
  setMeta('meta[name="application-name"]', "name", "application-name", "BaddieVibes", { alwaysForce: true });
  setMeta('meta[name="robots"]', "name", "robots", "noindex, nofollow", { alwaysForce: true });
}

export default function useVibesDomainBranding() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!isVibesHost()) return undefined;

    let scheduled = 0;
    const run = () => {
      scheduled = 0;
      applyVibesBranding(pathname);
    };
    // Collapses a burst of head mutations into one pass.
    const schedule = () => {
      if (!scheduled) scheduled = window.setTimeout(run, 60);
    };

    run();

    const observer = new MutationObserver(schedule);
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["content"],
    });

    // Belt and braces: an injection that replaces the whole <title> node can
    // land between mutation batches, so the branding is also re-asserted on a
    // slow heartbeat.
    const heartbeat = window.setInterval(run, 2000);

    return () => {
      observer.disconnect();
      window.clearInterval(heartbeat);
      window.clearTimeout(scheduled);
    };
  }, [pathname]);
}