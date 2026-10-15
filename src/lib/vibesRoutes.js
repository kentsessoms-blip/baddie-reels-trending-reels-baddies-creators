export const VIBES_PAGE_META = {
  "/vibes": {
    path: "/vibes",
    title: "BaddieVibes | BaddieLink",
    description: "Swipe through BaddieVibes from creators around the world. Watch vertical videos and visit each creator's BaddieLink profile. Premium members can record, upload and share their own vibes.",
  },
  "/vibes-trial": {
    path: "/vibes-trial",
    title: "1 Month of BaddieVibes Free | First 1,000 Baddies",
    description: "The first 1,000 baddies can claim 30 days of BaddieVibes free. Check the available spots and claim your free month.",
  },
};
export const VIBES_REDIRECTS = { "/reels": "/vibes", "/shorts": "/vibes" };
export function vibesRoutePath(pathname) {
  return pathname.replace(/\/+$/, "").toLowerCase();
}