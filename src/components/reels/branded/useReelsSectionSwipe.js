import { useRef } from "react";

const CONTROLS = 'button:not(.br-play-surface):not(.vf-play-surface), a, input, textarea, select, [contenteditable], [role="button"], [role="slider"], video[controls], iframe, .br-play-icon, .vf-play-icon';

export default function useReelsSectionSwipe(onStep) {
  const gesture = useRef(null);
  const suppressClick = useRef(false);

  return {
    onPointerDownCapture(event) {
      gesture.current = null;
      suppressClick.current = false;
      if (!event.isPrimary || event.pointerType !== "touch" || !window.matchMedia("(max-width: 1023px)").matches) return;
      if (!event.target.closest?.(".br-scroll") || event.target.closest(CONTROLS)) return;
      gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    },
    onPointerMoveCapture(event) {
      const start = gesture.current;
      if (!start || start.id !== event.pointerId || start.axis) return;
      const dx = Math.abs(event.clientX - start.x);
      const dy = Math.abs(event.clientY - start.y);
      if (dx >= 12 && dx > dy * 1.35) start.axis = "horizontal";
      else if (dy >= 12 && dy >= dx) gesture.current = null;
    },
    onPointerCancelCapture() { gesture.current = null; },
    onPointerUpCapture(event) {
      const start = gesture.current;
      gesture.current = null;
      if (!start || start.id !== event.pointerId) return;
      const dx = event.clientX - start.x;
      const dy = Math.abs(event.clientY - start.y);
      if (Math.abs(dx) < 44 || Math.abs(dx) <= dy * 1.35) return;
      // The full video surface still plays on a tap, but never on a swipe.
      suppressClick.current = true;
      onStep(dx < 0 ? 1 : -1);
    },
    onClickCapture(event) {
      if (!suppressClick.current || event.detail === 0) return;
      suppressClick.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}