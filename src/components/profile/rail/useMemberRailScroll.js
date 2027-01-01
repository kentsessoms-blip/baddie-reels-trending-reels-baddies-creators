import { useEffect, useRef, useState } from 'react';

export default function useMemberRailScroll() {
  const ref = useRef(null);
  const [edges, setEdges] = useState({ previous: false, next: false });
  const step = (direction, items = 1) => {
    const track = ref.current;
    if (!track) return;
    const first = track.firstElementChild;
    const gap = parseFloat(window.getComputedStyle(track).columnGap) || 0;
    const distance = (first.getBoundingClientRect().width + gap) * items;
    track.scrollBy({ left: direction * distance, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  useEffect(() => {
    const track = ref.current;
    let lastWheel = -Infinity;
    const measure = () => {
      const previous = track.scrollLeft > 1;
      const next = track.scrollLeft + track.clientWidth < track.scrollWidth - 1;
      setEdges((before) => before.previous === previous && before.next === next ? before : { previous, next });
    };
    const wheel = (event) => {
      if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const direction = Math.sign(event.deltaY);
      if (direction > 0 ? track.scrollLeft + track.clientWidth >= track.scrollWidth - 1 : track.scrollLeft <= 1) return;
      event.preventDefault();
      if (event.timeStamp - lastWheel < 160) return;
      lastWheel = event.timeStamp;
      step(direction);
    };
    const resize = new ResizeObserver(measure);
    const children = new MutationObserver(measure);
    resize.observe(track);
    children.observe(track, { childList: true });
    track.addEventListener('scroll', measure, { passive: true });
    track.addEventListener('wheel', wheel, { passive: false });
    measure();
    return () => {
      resize.disconnect();
      children.disconnect();
      track.removeEventListener('scroll', measure);
      track.removeEventListener('wheel', wheel);
    };
  }, []);

  return { ref, ...edges, step };
}