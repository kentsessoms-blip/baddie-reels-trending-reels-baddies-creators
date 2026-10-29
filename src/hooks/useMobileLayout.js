import { useEffect, useState } from "react";

// The BaddieVibes mobile breakpoint: everything below the desktop three-zone
// layout (1024px) gets the phone/tablet shell. The first value is read
// synchronously so the first paint already renders the right shell instead of
// flashing the other one, and the listener keeps it correct on rotation or a
// window resize.
export default function useMobileLayout(maxWidth = 1023) {
  const QUERY = `(max-width: ${maxWidth}px)`;
  const [mobile, setMobile] = useState(() =>
    typeof window === "undefined" ? false : window.matchMedia(QUERY).matches
  );

  useEffect(() => {
    const query = window.matchMedia(QUERY);
    const onChange = (event) => setMobile(event.matches);
    setMobile(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [QUERY]);

  return mobile;
}