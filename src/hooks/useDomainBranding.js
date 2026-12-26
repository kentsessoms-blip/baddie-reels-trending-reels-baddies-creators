import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { applyDomainBranding, brandingForHost } from "@/lib/domainBranding";
import { baddieIdPageSeo } from "@/lib/baddieIdSeo";
import { baddieLinkPageSeo, applyBaddieLinkPageSeo } from "@/lib/baddielinkSeo";

// Keeps a branded host's title and social metadata honest on every route.
//
// The document ships with BaddieLink's defaults and the platform's SEO pass can
// re-inject them long after this app hydrates, so the branding is re-asserted on
// a slow heartbeat and after any <head> change instead of patched once.
//
// Everything is gated on the request host: baddielink.me and every other host
// never enter this code path and keep their metadata exactly as it is.
export default function useDomainBranding() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const branding = brandingForHost(window.location.hostname);
    const linkSeo = baddieIdPageSeo(window.location.hostname, pathname) || baddieLinkPageSeo(window.location.hostname, pathname);
    if (!branding && !linkSeo) return undefined;

    let scheduled = 0;
    const run = () => {
      scheduled = 0;
      if (linkSeo) applyBaddieLinkPageSeo(linkSeo);
      else applyDomainBranding(branding, pathname);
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

    // An injection that replaces the whole <title> node can land between
    // mutation batches, so the branding is also re-asserted on a heartbeat.
    const heartbeat = window.setInterval(run, 2000);

    return () => {
      observer.disconnect();
      window.clearInterval(heartbeat);
      window.clearTimeout(scheduled);
    };
  }, [pathname]);
}