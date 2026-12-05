import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const STORE_KEY = "baddie:scroll-positions";

const getHashId = (hash) => {
  const rawId = hash.slice(1);

  try {
    return decodeURIComponent(rawId);
  } catch {
    return rawId;
  }
};

function readStore() {
  try {
    return JSON.parse(sessionStorage.getItem(STORE_KEY) || "{}") || {};
  } catch (error) {
    return {};
  }
}

function writeStore(store) {
  try {
    sessionStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch (error) {
    // Private mode: the page still works, it just cannot remember the spot.
  }
}

// Keeps each page's scroll position for the length of the visit, so going back
// returns the visitor to the same card in the feed instead of the top of the
// page. Forward navigation still starts at the top, and a hash link still wins.
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    let timer = 0;
    const save = () => {
      const store = readStore();
      store[pathname] = window.scrollY;
      writeStore(store);
    };
    // Trailing debounce: cheap during a long scroll, exact when it stops.
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(save, 120);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      save();
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    if (navigationType === "POP") {
      const saved = Number(readStore()[pathname] || 0);
      if (!saved) return;
      const restore = () => window.scrollTo({ top: saved, left: 0, behavior: "instant" });
      // Once right away for instant renders, once after the page's data paints.
      restore();
      const timer = window.setTimeout(restore, 320);
      return () => window.clearTimeout(timer);
    }

    if (hash) {
      const id = getHashId(hash);
      const timer = window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 50);
      return () => window.clearTimeout(timer);
    }

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash, navigationType]);

  return null;
}