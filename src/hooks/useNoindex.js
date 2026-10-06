import { useEffect } from "react";

// Marks a page noindex,nofollow while mounted. Used on all contest pages so
// private contestants never appear in search engines or sitemaps.
export default function useNoindex() {
  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "robots");
      document.head.appendChild(meta);
    }
    const prev = meta.getAttribute("content") || "";
    meta.setAttribute("content", "noindex,nofollow");
    return () => {
      meta.setAttribute("content", prev || "index,follow");
    };
  }, []);
}