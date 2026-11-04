import { useEffect } from "react";

const BASE_URL = "https://www.baddielink.me";
const BASE_TITLE = "BaddieLink | Free Link in Bio & Digital Profile for Creators";
const BASE_DESCRIPTION =
  "Create your free BaddieLink profile. Share social media, photos, videos, business links and more with one customizable link. Build your brand and get discovered.";
const BASE_IMAGE =
  "https://media.base44.com/images/public/6ab041b4a106539f0880807e/5310c8b46_generated_image.png";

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
  document.title = BASE_TITLE;
  upsertMeta('meta[name="description"]', "name", "description", BASE_DESCRIPTION);
  upsertMeta('meta[name="robots"]', "name", "robots", "index, follow, max-image-preview:large");
  upsertMeta('meta[property="og:title"]', "property", "og:title", BASE_TITLE);
  upsertMeta('meta[property="og:description"]', "property", "og:description", BASE_DESCRIPTION);
  upsertMeta('meta[property="og:image"]', "property", "og:image", BASE_IMAGE);
  upsertMeta('meta[property="og:url"]', "property", "og:url", `${BASE_URL}/`);
  upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", BASE_TITLE);
  upsertMeta('meta[name="twitter:description"]', "name", "twitter:description", BASE_DESCRIPTION);
  upsertMeta('meta[name="twitter:image"]', "name", "twitter:image", BASE_IMAGE);
  upsertLink('link[rel="canonical"]', "canonical", `${BASE_URL}/`);
}

// useSeoMeta — sets document title, meta description, canonical URL, OG and
// Twitter cards for a page. Resets to homepage defaults on unmount so the
// next route never inherits the previous page's metadata.
export function useSeoMeta({ title, description, path, image, robots, type = "website", canonicalUrl, imageAlt = "BaddieVibes short video community" }) {
  useEffect(() => {
    const url = canonicalUrl || `${BASE_URL}${path || "/"}`;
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

    return () => {
      applyBase();
    };
  }, [title, description, path, image, robots, type, canonicalUrl, imageAlt]);
}

export { BASE_URL, BASE_TITLE, BASE_DESCRIPTION, BASE_IMAGE };