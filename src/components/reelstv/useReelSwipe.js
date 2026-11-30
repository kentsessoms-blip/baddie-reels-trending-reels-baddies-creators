import { useEffect, useRef } from "react";

// One reel per gesture on desktop, where there is no touch surface: a wheel
// notch or a mouse drag moves a single card. Touch keeps the browser's native
// scroll-snap, which already behaves like the popular vertical feeds.
export default function useReelSwipe({ rootRef, onStep, enabled = true }) {
  const stepRef = useRef(onStep);
  const lastWheel = useRef(0);

  useEffect(() => { stepRef.current = onStep; });

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enabled) return undefined;

    // A trackpad sends dozens of small wheel events per gesture. Throttling
    // keeps one gesture to one reel instead of racing through the feed.
    const onWheel = (event) => {
      if (event.ctrlKey || Math.abs(event.deltaY) < 6) return;
      event.preventDefault();
      const now = Date.now();
      if (now - lastWheel.current < 420) return;
      lastWheel.current = now;
      stepRef.current?.(event.deltaY > 0 ? 1 : -1);
    };

    let startY = null;
    const onPointerDown = (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      const target = event.target;
      if (target instanceof Element && target.closest("button, a, input, textarea, select, [role='button']")) return;
      startY = event.clientY;
    };
    const onPointerUp = (event) => {
      if (startY === null) return;
      const distance = event.clientY - startY;
      startY = null;
      if (Math.abs(distance) > 60) stepRef.current?.(distance < 0 ? 1 : -1);
    };

    root.addEventListener("wheel", onWheel, { passive: false });
    root.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [rootRef, enabled]);
}