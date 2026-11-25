import { useEffect } from "react";

// The one canonical host for this app's indexable pages.
const BASE_URL = "https://baddie.id";
const BASE_TITLE = "BaddieLink | Free Link in Bio & Digital Profile for Creators";
const BASE_DESCRIPTION =
  "Create your free BaddieLink profile. Share social media, photos, videos, business links and more with one customizable link. Build your brand and get discovered.";
const BASE_IMAGE =
  "https://media.base44.com/images/public/6ab041b4a106539f0880807e/5310c8b46_generated_image.png";

// The vibes domain carries its own identity and is never indexed: every page on
// it is a feed or a video page.
const VIBES_HOST = "baddievibes.tv";
const VIBES_URL = `https://${VIBES_HOST}`;
// The reels site owns its own canonical host: its pages must never point at
// baddie.id, which would hand the reels ranking to the link-in-bio site.
const REELS_HOSTS = ["baddiereels.tv", "baddiereels.com"];
const VIBES_TITLE = "Baddie Reels | Short Videos, Reels & Baddie Creators";
const VIBES_DESCRIPTION =
  "Watch, create and share short videos on Baddie Reels: reels and vibes from Baddie creators, trending creators and categories to explore.";

function onVibesHost() {
  if (typeof window === "undefined") return false;
  return window.location.hostname.toLowerCase().replace(/^www\./, "") === VIBES_HOST;
}

function siteBase() {
  if (typeof window === "undefined") return BASE_URL;
  const host = window.location.hostname.toLowerCase().replace(/^www\./, "");
  if (host === VIBES_HOST || REELS_HOSTS.includes(host)) return `https://${host}`;
  return BASE_URL;
}

function upsertMeta(selector, key, value, content) {
  let tag = document.querySelector(selector);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(key, value);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

function upsertLink(selector, rel, href) {
  let link = document.querySelector(selector);
  if (!link) {
    link = document.createElement("link");
    link.rel = rel;
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

function applyBase() {
  const vibes = onVibesHost();
  const title = vibes ? VIBES_TITLE : BASE_TITLE;
  const description = vibes ? VIBES_DESCRIPTION : BASE_DESCRIPTION;
  document.title = title;
  upsertMeta('meta[name="description"]', "name", "description", description);
  upsertMeta('meta[name="robots"]', "name", "robots", vibes ? "noindex, nofollow" : "index, follow, max-image-preview:large");
  upsertMeta('meta[property="og:title"]', "property", "og:title", title);
  upsertMeta('meta[property="og:description"]', "property", "og:description", description);
  upsertMeta('meta[property="og:image"]', "property", "og:image", BASE_IMAGE);
  upsertMeta('meta[property="og:url"]', "property", "og:url", `${siteBase()}/`);
  upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
  upsertMeta('meta[name="twitter:description"]', "name", "twitter:description", description);
  upsertMeta('meta[name="twitter:image"]', "name", "twitter:image", BASE_IMAGE);
  upsertLink('link[rel="canonical"]', "canonical", `${siteBase()}/`);
}

// useSeoMeta — sets document title, meta description, canonical URL, OG and
// Twitter cards for a page. Resets to homepage defaults on unmount so the
// next route never inherits the previous page's metadata.
export function useSeoMeta({ title, description, path, image, robots, type = "website", canonicalUrl, imageAlt = "Baddie Reels short video community", siteName }) {
  useEffect(() => {
    const url = canonicalUrl || `${siteBase()}${path || "/"}`;
    const img = image || BASE_IMAGE;
    const robotsContent = robots || "index, follow, max-image-preview:large";

    document.title = title;
    upsertMeta('meta[name="description"]', "name", "description", description);
    upsertMeta('meta[name="robots"]', "name", "robots", robotsContent);
    upsertMeta('meta[property="og:type"]', "property", "og:type", type);
    upsertMeta('meta[property="og:title"]', "property", "og:title", title);
    upsertMeta('meta[property="og:description"]', "property", "og:description", description);
    upsertMeta('meta[property="og:image"]', "property", "og:image", img);
    upsertMeta('meta[property="og:image:width"]', "property", "og:image:width", "1200");
    upsertMeta('meta[property="og:image:height"]', "property", "og:image:height", "630");
    upsertMeta('meta[property="og:image:alt"]', "property", "og:image:alt", imageAlt);
    upsertMeta('meta[property="og:url"]', "property", "og:url", url);
    upsertMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
    upsertMeta('meta[name="twitter:description"]', "name", "twitter:description", description);
    upsertMeta('meta[name="twitter:image"]', "name", "twitter:image", img);
    upsertLink('link[rel="canonical"]', "canonical", url);
    // A page that belongs to its own brand names it in the preview; every other
    // page keeps the document's BaddieLink site name.
    if (siteName) {
      upsertMeta('meta[property="og:site_name"]', "property", "og:site_name", siteName);
      upsertMeta('meta[name="application-name"]', "name", "application-name", siteName);
    }

    return () => {
      applyBase();
      if (siteName) {
        upsertMeta('meta[property="og:site_name"]', "property", "og:site_name", "BaddieLink");
        upsertMeta('meta[name="application-name"]', "name", "application-name", "BaddieLink");
      }
    };
  }, [title, description, path, image, robots, type, canonicalUrl, imageAlt, siteName]);
}

export { BASE_URL, BASE_TITLE, BASE_DESCRIPTION, BASE_IMAGE };