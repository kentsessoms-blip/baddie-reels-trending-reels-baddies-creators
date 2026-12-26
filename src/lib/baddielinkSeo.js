const HOST = "baddielink.me";
const HOME = "https://baddielink.me/";
const IMAGE = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/5310c8b46_generated_image.png";
const REELS_IMAGE = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/e48b9bdc8dc275e98a809e8421c9bc0b_generated_image.png";
export function baddieLinkPageSeo(hostname, pathname) {
  const host = String(hostname || "").toLowerCase().replace(/^www\./, "");
  const path = String(pathname || "/").toLowerCase().replace(/\/+$/, "") || "/";
  if (host !== HOST && !(host === "baddie.id" && path === "/baddielink")) return null;
  if (["/", "/home", "/baddielink"].includes(path)) return {
    title: "BaddieLink | Link in Bio & Creator Profiles",
    description: "Create your free BaddieLink profile, share links and reels, and connect with new audiences in one beautiful page.",
    canonical: HOME, site: "BaddieLink", image: IMAGE, imageAlt: "BaddieLink free link in bio for creators"
  };
  if (path === "/reels") return {
    title: "Baddie Reels | Short Videos & Creators",
    description: "Discover short videos from Baddie creators. Watch reels and share your profile on BaddieLink.",
    canonical: "https://baddiereels.tv/reels", site: "BaddieLink", image: REELS_IMAGE
  };
  return null;
}
export function applyBaddieLinkPageSeo(seo, doc = document) {
  if (!seo) return;
  if (doc.title !== seo.title) doc.title = seo.title;
  const meta = (attr, key, value) => {
    let element = doc.querySelector(`meta[${attr}="${key}"]`);
    if (!element) { element = doc.createElement("meta"); element.setAttribute(attr, key); doc.head.appendChild(element); }
    if (element.getAttribute("content") !== value) element.setAttribute("content", value);
  };
  meta("name", "description", seo.description);
  meta("property", "og:title", seo.title);
  meta("property", "og:description", seo.description);
  meta("property", "og:site_name", seo.site);
  meta("property", "og:url", seo.canonical);
  meta("property", "og:image", seo.image);
  if (seo.imageAlt) meta("property", "og:image:alt", seo.imageAlt);
  meta("name", "application-name", seo.site);
  meta("name", "twitter:title", seo.title);
  meta("name", "twitter:description", seo.description);
  meta("name", "twitter:image", seo.image);
  let canonical = doc.querySelector('link[rel="canonical"]');
  if (!canonical) { canonical = doc.createElement("link"); canonical.rel = "canonical"; doc.head.appendChild(canonical); }
  if (canonical.getAttribute("href") !== seo.canonical) canonical.setAttribute("href", seo.canonical);
}
