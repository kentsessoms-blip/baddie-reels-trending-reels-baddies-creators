import { useLayoutEffect } from "react";

export default function useSystemTheme() {
  useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      let preference;
      // Storage can be unavailable in a private browser or embedded webview.
      try { preference = window.localStorage.getItem("theme"); } catch { preference = null; }
      const dark = preference === "dark" || (preference !== "light" && media.matches);
      document.documentElement.classList.toggle("dark", dark);
    };
    const storageChanged = (event) => { if (event.key === "theme" || event.key === null) apply(); };
    apply();
    if (media.addEventListener) media.addEventListener("change", apply);
    else media.addListener(apply);
    window.addEventListener("storage", storageChanged);
    return () => {
      if (media.removeEventListener) media.removeEventListener("change", apply);
      else media.removeListener(apply);
      window.removeEventListener("storage", storageChanged);
    };
  }, []);
}