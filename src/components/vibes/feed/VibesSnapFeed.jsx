import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import VibesFeedCard from "@/components/vibes/feed/VibesFeedCard";

// The vertical video feed: one card per screen, only the card on screen plays,
// and the next page is requested as the last card comes into view — never a
// download of the whole feed at once.
export default function VibesSnapFeed({ items, tab, user, blocked, focusedVibeId, onAction, onSearchTag, onActiveChange, hasMore = false, loadingMore = false, onLoadMore }) {
  const scroll = useRef(null);
  const more = useRef(null);
  const [active, setActive] = useState(-1);
  const onActiveChangeRef = useRef(onActiveChange);
  const loadMoreRef = useRef(onLoadMore);
  const busy = useRef(false);
  useEffect(() => { onActiveChangeRef.current = onActiveChange; });
  useEffect(() => { loadMoreRef.current = onLoadMore; });
  useEffect(() => { if (!loadingMore) busy.current = false; }, [loadingMore]);
  useEffect(() => {
    const root = scroll.current;
    if (!root) return;
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      const index = Number(entry.target.dataset.index);
      if (entry.isIntersecting && entry.intersectionRatio >= 0.65) { setActive(index); onActiveChangeRef.current?.(items[index]); }
      else setActive((current) => current === index ? -1 : current);
    }), { root, threshold: [0, 0.65] });
    root.querySelectorAll("[data-vibe-item]").forEach((item) => observer.observe(item));
    const show = focusedVibeId || new URLSearchParams(window.location.search).get("show");
    const index = items.findIndex((item) => item.id === show);
    const target = root.querySelector(`[data-index="${index}"]`);
    if (target) root.scrollTo({ top: root.scrollTop + target.getBoundingClientRect().top - root.getBoundingClientRect().top, behavior: "instant" });
    return () => observer.disconnect();
  }, [items, focusedVibeId]);
  useEffect(() => {
    const root = scroll.current;
    const node = more.current;
    if (!root || !node || !hasMore) return;
    const observer = new IntersectionObserver((entries) => {
      if (busy.current || !entries.some((entry) => entry.isIntersecting)) return;
      busy.current = true;
      loadMoreRef.current?.();
    }, { root, rootMargin: "320px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, items.length]);
  const keyboard = (event) => {
    if (event.target !== event.currentTarget) return;
    if (!["ArrowDown", "ArrowUp", "PageDown", "PageUp"].includes(event.key)) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(items.length - 1, Math.max(0, active) + (["ArrowDown", "PageDown"].includes(event.key) ? 1 : -1)));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = scroll.current;
    const target = root?.querySelector(`[data-index="${next}"]`);
    if (target) root.scrollTo({ top: root.scrollTop + target.getBoundingClientRect().top - root.getBoundingClientRect().top, behavior: reduce ? "instant" : "smooth" });
  };
  return <div ref={scroll} id="vibes-feed" role="tabpanel" aria-labelledby={`vibes-${tab}-tab`} aria-label="Baddie Reels vertical video feed" tabIndex={0} onKeyDown={keyboard} className="vf-scroll">
    {items.flatMap((vibe, index) => {
      const card = <VibesFeedCard key={vibe.id} vibe={vibe} index={index} active={active === index} playing={active === index && !blocked} user={user} onAction={onAction} onSearchTag={onSearchTag} />;
      if (!user && index > 0 && (index + 1) % 3 === 0 && index < items.length - 1) {
        return [card, <div key={`upsell-${vibe.id}`} className="vf-upsell"><div className="vf-upsell-inner"><p className="vf-upsell-title">Love Baddie Reels?</p><Link to="/register" className="vf-upsell-cta">Sign up to post your vibe</Link></div></div>];
      }
      return [card];
    })}
    {hasMore && <div ref={more} className="vf-more" aria-hidden="true" />}
    {loadingMore && <p className="sr-only" role="status">Loading more vibes</p>}
  </div>;
}