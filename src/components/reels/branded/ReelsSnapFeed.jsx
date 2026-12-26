import React, { useEffect, useRef, useState } from "react";
import ReelsFeedItem from "@/components/reels/branded/ReelsFeedItem";

// One reel per screen. Only the card filling the viewport is allowed to play,
// and the next page is requested as the last card comes into view.
export default function ReelsSnapFeed({ items, user, onAction, onSearchTag, hasMore, loadingMore, onLoadMore }) {
  const scroll = useRef(null);
  const more = useRef(null);
  const busy = useRef(false);
  const loadRef = useRef(onLoadMore);
  // Nothing plays until a visible card fills the viewport.
  const [active, setActive] = useState(-1);

  useEffect(() => { loadRef.current = onLoadMore; });
  useEffect(() => { if (!loadingMore) busy.current = false; }, [loadingMore]);

  useEffect(() => {
    const root = scroll.current;
    if (!root) return;
    const visible = new Map();
    setActive(-1);
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) visible.set(Number(entry.target.dataset.index), entry.isIntersecting ? entry.intersectionRatio : 0);
      const best = [...visible.entries()].filter(([,ratio]) => ratio >= 0.65).sort((a,b) => b[1]-a[1])[0];
      setActive(best ? best[0] : -1);
    }, { root, threshold: [0, 0.65, 1] });
    root.querySelectorAll("[data-br-item]").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [items]);

  useEffect(() => {
    const root = scroll.current;
    const node = more.current;
    if (!root || !node || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (busy.current || !entries.some((entry) => entry.isIntersecting)) return;
        busy.current = true;
        loadRef.current?.();
      },
      { root, rootMargin: "320px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, items.length]);

  const onKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;
    const step = ["ArrowDown", "PageDown"].includes(event.key) ? 1 : ["ArrowUp", "PageUp"].includes(event.key) ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(items.length - 1, active + step));
    const target = scroll.current?.querySelector(`[data-index="${next}"]`);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (target) {
      scroll.current.scrollTo({
        top: scroll.current.scrollTop + target.getBoundingClientRect().top - scroll.current.getBoundingClientRect().top,
        behavior: reduce ? "instant" : "smooth",
      });
    }
  };

  return (
    <div ref={scroll} id="br-reels-scroll" className="br-scroll" tabIndex={0} onKeyDown={onKeyDown} aria-label="Baddie Reels vertical feed">
      <div id="br-feed-start" className="br-feed-anchor" aria-hidden="true" />
      {items.map((vibe, index) => (
        <ReelsFeedItem
          key={vibe.id}
          vibe={vibe}
          index={index}
          active={active === index}
          user={user}
          onAction={onAction}
          onSearchTag={onSearchTag}
        />
      ))}
      {hasMore && <div ref={more} className="br-more" aria-hidden="true" />}
      {loadingMore && <p className="sr-only" role="status">Loading more reels</p>}
    </div>
  );
}
