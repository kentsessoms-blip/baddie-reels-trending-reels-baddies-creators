export const VIBES_PAGE_META = {
  "/vibes": {
    path: "/vibes",
    title: "BaddieVibes | BaddieLink",
    description: "Watch BaddieVibes from creators around the world. Videos play only when you tap. Premium members can record, upload and share their own vibes.",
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