import { useLocation } from "react-router-dom";

export function hidesFeedChrome(pathname) {
  const path = pathname.toLowerCase().replace(/\/+$/, "");
  return ["/vibes", "/reels", "/shorts"].includes(path) || path.startsWith("/vibe/");
}

export default function FeedPageChrome({ children }) {
  const { pathname } = useLocation();
  return hidesFeedChrome(pathname) ? null : children;
}