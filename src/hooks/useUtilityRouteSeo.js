import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { brandingForHost } from "@/lib/domainBranding";

// Account, checkout and admin screens are tools, not pages: they must never be
// indexed and must never declare a canonical address. Applied from the router so
// it also covers the utility routes that redirect before their page mounts.
const NOINDEX_PATHS = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/dashboard",
  "/order",
  "/admin",
  "/onboarding",
  "/shorts/create",
  "/billing/thank-you",
  "/billing-thank-you",
];

const INDEX_ROBOTS = "index, follow, max-image-preview:large";
const NOINDEX_ROBOTS = "noindex,nofollow";
const CANONICAL_HOST = "https://baddie.id";

function isUtilityRoute(pathname) {
  const path = String(pathname || "/").toLowerCase().replace(/\/+$/, "") || "/";
  return NOINDEX_PATHS.some((entry) => path === entry || path.startsWith(`${entry}/`));
}

function robotsMeta() {
  let meta = document.querySelector('meta[name="robots"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("name", "robots");
    document.head.appendChild(meta);
  }
  return meta;
}

export default function useUtilityRouteSeo() {
  const { pathname } = useLocation();
  const forced = useRef(false);

  useEffect(() => {
    const meta = robotsMeta();

    if (isUtilityRoute(pathname)) {
      meta.setAttribute("content", NOINDEX_ROBOTS);
      document.querySelector('link[rel="canonical"]')?.remove();
      forced.current = true;
      return;
    }

    // Leaving a utility route: restore the indexable default only if nothing
    // else has claimed the tag since.
    if (forced.current) {
      forced.current = false;
      if (meta.getAttribute("content") === NOINDEX_ROBOTS) {
        meta.setAttribute("content", INDEX_ROBOTS);
      }
    }

    // Canonicals are host-aware: baddie.id and baddielink.me pages point at
    // baddie.id, while a branded host (the reels site, the trucker site) is
    // canonical to itself so it never hands its ranking to baddie.id.
    const indexable = (meta.getAttribute("content") || "").startsWith("index");
    if (!indexable) return;

    const branded = brandingForHost(window.location.hostname);
    const base = branded ? window.location.origin : CANONICAL_HOST;
    const target = `${base}${pathname === "/" ? "/" : pathname}`;
    const canonical = document.querySelector('link[rel="canonical"]');

    if (!canonical) {
      const link = document.createElement("link");
      link.rel = "canonical";
      link.setAttribute("href", target);
      document.head.appendChild(link);
      return;
    }

    const href = canonical.getAttribute("href") || "";
    const mustFix =
      // never a base44.app canonical, on any host
      href.includes(".base44.app") ||
      // a branded host is never canonical to another site
      (!!branded && !href.startsWith(window.location.origin)) ||
      // the retired link-in-bio host is never canonical
      href.includes("baddielink.me") ||
      // an indexable page never inherits the homepage canonical
      (href === `${base}/` && pathname !== "/");

    if (mustFix && href !== target) canonical.setAttribute("href", target);
  }, [pathname]);
}