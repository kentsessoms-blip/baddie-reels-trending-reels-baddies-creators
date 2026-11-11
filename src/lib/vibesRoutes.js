export const VIBES_PAGE_META = {
  "/vibes": {
    path: "/vibes",
    title: "BaddieVibes | Short Videos, Reels & Creators",
    description: "Discover BaddieVibes! Watch, create and share short videos, discover trending creators, and show off your vibe. Join the BaddieLink creator network.",
    image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/6af519080_generated_image.png",
    // The feed is never indexed and never enters a sitemap; public profile
    // pages keep their own indexing rules.
    robots: "noindex, nofollow",
  },
  "/vibes-trial": {
    path: "/vibes-trial",
    title: "1 Month of BaddieVibes Free | Launch Trial",
    description: "Claim 30 days of BaddieVibes free while launch spots last. The trial page shows the real number of spots remaining.",
  },
};
export const VIBES_REDIRECTS = { "/reels": "/vibes", "/shorts": "/vibes" };
export function vibesRoutePath(pathname) {
  return pathname.replace(/\/+$/, "").toLowerCase();
}