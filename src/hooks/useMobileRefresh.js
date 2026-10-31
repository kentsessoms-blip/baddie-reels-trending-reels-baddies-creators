import { useEffect, useRef } from "react";

// Register existing list loaders with the shared mobile pull gesture.
export default function useMobileRefresh(refresh, enabled = true) {
  const latest = useRef(refresh);
  useEffect(() => { latest.current = refresh; });
  useEffect(() => {
    if (!enabled) return;
    const listener = (event) => event.detail.waitUntil(Promise.resolve().then(() => latest.current()));
    window.addEventListener("mobile-pull-refresh", listener);
    return () => window.removeEventListener("mobile-pull-refresh", listener);
  }, [enabled]);
}