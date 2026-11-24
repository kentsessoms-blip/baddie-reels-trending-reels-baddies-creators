export const VIBES_PAGE_META = {
  "/vibes": {
    path: "/vibes",
    title: "Baddie Reels | Short Videos, Reels & Creators",
    description: "Discover Baddie Reels! Watch, create and share short videos, discover trending creators, and show off your vibe. Join the BaddieLink creator network.",
    image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/6af519080_generated_image.png",
    // The feed is never indexed and never enters a sitemap; public profile
    // pages keep their own indexing rules.
    robots: "noindex, nofollow",
  },
  "/vibes-trial": {
    path: "/vibes-trial",
    title: "30 Days of Baddie Reels Premium Free | Launch Trial",
    description: "Claim 30 days of Baddie Reels Premium free during the limited launch offer. No card required.",
  },
};
export const VIBES_REDIRECTS = { "/reels": "/vibes", "/shorts": "/vibes" };
export function vibesRoutePath(pathname) {
  return pathname.replace(/\/+$/, "").toLowerCase();
}