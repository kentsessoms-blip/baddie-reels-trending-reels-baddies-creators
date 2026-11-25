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

    // One canonical host, naming the page itself: an indexable page must never
    // inherit the document's homepage canonical. A page that set its own is
    // left exactly as it is, and a noindex page declares none.
    if (brandingForHost(window.location.hostname)) return;
    const indexable = (meta.getAttribute("content") || "").startsWith("index");
    if (!indexable) return;
    const target = `${CANONICAL_HOST}${pathname === "/" ? "/" : pathname}`;
    const canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      const link = document.createElement("link");
      link.rel = "canonical";
      link.setAttribute("href", target);
      document.head.appendChild(link);
      return;
    }
    if (canonical.getAttribute("href") === `${CANONICAL_HOST}/` && pathname !== "/") {
      canonical.setAttribute("href", target);
    }
  }, [pathname]);
}