// Resolve the nearest vertical scrolling surface, never refreshing mid-list.
export function refreshSurface(target) {
  if (target.closest?.("input, textarea, select, [contenteditable=true], [role=slider], [role=dialog], [data-vaul-drawer], [draggable=true], [data-rfd-drag-handle-draggable-id]")) return null;
  for (let node = target; node && node !== document.body; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (/(auto|scroll)/.test(overflowY) && node.scrollHeight > node.clientHeight + 1) return node.scrollTop <= 0 ? node : null;
  }
  const page = document.scrollingElement;
  return page?.scrollTop <= 0 ? page : null;
}

export function listenForPull(onDistance, onRelease, isBusy) {
  let gesture = null;
  const reset = () => { gesture = null; onDistance(0); };
  const start = (event) => {
    if (isBusy() || event.touches.length !== 1) return;
    const surface = refreshSurface(event.target);
    gesture = surface ? { x: event.touches[0].clientX, y: event.touches[0].clientY, surface, distance: 0 } : null;
  };
  const move = (event) => {
    if (!gesture) return;
    if (event.touches.length !== 1 || gesture.surface.scrollTop > 0) { reset(); return; }
    const dx = event.touches[0].clientX - gesture.x;
    const dy = event.touches[0].clientY - gesture.y;
    if (dy < -8 || Math.abs(dx) > Math.max(12, dy)) { reset(); return; }
    if (dy < 10 || !event.cancelable) return;
    event.preventDefault();
    gesture.distance = Math.min(100, dy * .45);
    onDistance(gesture.distance);
  };
  const end = () => { const ready = gesture?.distance >= 64; reset(); if (ready && !isBusy()) onRelease(); };
  document.addEventListener("touchstart", start, { passive: true });
  document.addEventListener("touchmove", move, { passive: false });
  document.addEventListener("touchend", end);
  document.addEventListener("touchcancel", reset);
  return () => {
    document.removeEventListener("touchstart", start); document.removeEventListener("touchmove", move);
    document.removeEventListener("touchend", end); document.removeEventListener("touchcancel", reset);
  };
}