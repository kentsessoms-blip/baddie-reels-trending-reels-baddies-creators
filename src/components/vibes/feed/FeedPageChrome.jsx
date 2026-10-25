import { useLocation } from "react-router-dom";

export default function FeedPageChrome({ children }) {
  const { pathname } = useLocation();
  const path = pathname.toLowerCase().replace(/\/+$/, "");
  // The feed and a single shared vibe are full-screen: no floating launcher over them.
  return ["/vibes", "/reels", "/shorts"].includes(path) || path.startsWith("/vibe/") ? null : children;
}