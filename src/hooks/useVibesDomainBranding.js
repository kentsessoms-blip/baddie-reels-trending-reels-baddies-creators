import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// BaddieVibes carries its own identity on its own domain. The document's static
// defaults are BaddieLink's, and a late platform SEO pass can re-inject them, so
// the vibes host re-asserts its title and core meta, leaving any page-level
// BaddieVibes metadata already on the page untouched.
const VIBES_HOST = "baddievibes.tv";
const VIBES_TITLE = "BaddieVibes | Short Videos, Reels & Baddie Creators";
const VIBES_DESCRIPTION =
  "Watch, create and share short videos on BaddieVibes: reels and vibes from Baddie creators, trending creators and categories to explore.";

const looksLikeBaddieLink = (value) => /baddielink/i.test(String(value || ""));

export default function useVibesDomainBranding() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.hostname.toLowerCase().replace(/^www\./, "") !== VIBES_HOST) return;

    const setContent = (selector, value) => {
      const node = document.querySelector(selector);
      if (node) node.setAttribute("content", value);
    };

    const apply = () => {
      if (!/baddievibes/i.test(document.title)) document.title = VIBES_TITLE;
      const description = document.querySelector('meta[name="description"]');
      if (description && (looksLikeBaddieLink(description.getAttribute("content")) || !description.getAttribute("content"))) {
        description.setAttribute("content", VIBES_DESCRIPTION);
      }
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle && looksLikeBaddieLink(ogTitle.getAttribute("content"))) ogTitle.setAttribute("content", document.title);
      const twitterTitle = document.querySelector('meta[name="twitter:title"]');
      if (twitterTitle && looksLikeBaddieLink(twitterTitle.getAttribute("content"))) twitterTitle.setAttribute("content", document.title);
      setContent('meta[property="og:site_name"]', "BaddieVibes");
      setContent('meta[name="application-name"]', "BaddieVibes");
      setContent('meta[name="robots"]', "noindex, nofollow");
    };

    apply();
    // Runs again after late injections settle.
    const timer = setTimeout(apply, 800);
    return () => clearTimeout(timer);
  }, [pathname]);
}