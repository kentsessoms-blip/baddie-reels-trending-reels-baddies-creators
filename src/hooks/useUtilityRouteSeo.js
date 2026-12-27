import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { canonicalFor, isReelsPath, LINKS_SITE, REELS_SITE } from "@/lib/canonical";
import { baddieIdPageSeo } from "@/lib/baddieIdSeo";
import { baddieLinkPageSeo } from "@/lib/baddielinkSeo";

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
  "/trucker/settings",
];

const INDEX_ROBOTS = "index, follow, max-image-preview:large";
const NOINDEX_ROBOTS = "noindex,nofollow";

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

    // Canonicals are decided by content, not by the host that served the page:
    // reels pages point at baddiereels.tv, every BaddieLink page at baddie.id,
    // so the reels site is never duplicated across the attached domains.
    const indexable = (meta.getAttribute("content") || "").startsWith("index");
    if (!indexable) return;

    const linkSeo = baddieIdPageSeo(window.location.hostname, pathname) || baddieLinkPageSeo(window.location.hostname, pathname);
    const expected = linkSeo?.canonical || canonicalFor(pathname);
    const canonical = document.querySelector('link[rel="canonical"]');

    if (!canonical) {
      const link = document.createElement("link");
      link.rel = "canonical";
      link.setAttribute("href", expected);
      document.head.appendChild(link);
      return;
    }

    const href = canonical.getAttribute("href") || "";
    const mustFix = !!linkSeo ||
      // never a base44.app canonical, on any host
      href.includes(".base44.app") ||
      // the retired link-in-bio host is never canonical
      href.includes("baddielink.me") ||
      // the wrong site for this content
      (isReelsPath(pathname) ? !href.startsWith(REELS_SITE) : !href.startsWith(LINKS_SITE)) ||
      // an indexable page never inherits a homepage canonical
      (href === `${REELS_SITE}/` && pathname !== "/") ||
      (href === `${LINKS_SITE}/` && pathname !== "/");

    if (mustFix && href !== expected) canonical.setAttribute("href", expected);
  }, [pathname]);
}