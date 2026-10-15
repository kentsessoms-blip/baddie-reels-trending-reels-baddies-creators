import { useLocation } from "react-router-dom";

export default function FeedPageChrome({ children }) {
  const { pathname } = useLocation();
  return ["/vibes", "/reels", "/shorts"].includes(pathname.toLowerCase().replace(/\/+$/, "")) ? null : children;
}