import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import VibesFeedCard from "@/components/vibes/feed/VibesFeedCard";

export default function VibesSnapFeed({ items, tab, user, blocked, focusedVibeId, onAction, onSearchTag, onActiveChange }) {
  const scroll = useRef(null);
  const [active, setActive] = useState(-1);
  const onActiveChangeRef = useRef(onActiveChange);
  useEffect(() => { onActiveChangeRef.current = onActiveChange; });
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
    if (index >= 0) root.scrollTo({ top: index * root.clientHeight, behavior: "instant" });
    return () => observer.disconnect();
  }, [items, focusedVibeId]);
  const keyboard = (event) => {
    if (event.target !== event.currentTarget) return;
    if (!["ArrowDown", "ArrowUp", "PageDown", "PageUp"].includes(event.key)) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(items.length - 1, Math.max(0, active) + (["ArrowDown", "PageDown"].includes(event.key) ? 1 : -1)));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroll.current?.scrollTo({ top: next * scroll.current.clientHeight, behavior: reduce ? "instant" : "smooth" });
  };
  return <div ref={scroll} id="vibes-feed" role="tabpanel" aria-labelledby={`vibes-${tab}-tab`} aria-label="BaddieVibes vertical video feed" tabIndex={0} onKeyDown={keyboard} className="vf-scroll">
    {items.flatMap((vibe, index) => {
      const card = <VibesFeedCard key={vibe.id} vibe={vibe} index={index} active={active === index} playing={active === index && !blocked} user={user} onAction={onAction} onSearchTag={onSearchTag} />;
      if (!user && index > 0 && (index + 1) % 3 === 0 && index < items.length - 1) {
        return [card, <div key={`upsell-${vibe.id}`} className="vf-upsell"><div className="vf-upsell-inner"><p className="vf-upsell-title">Love BaddieVibes?</p><Link to="/register" className="vf-upsell-cta">Sign up to post your vibe</Link></div></div>];
      }
      return [card];
    })}
  </div>;
}