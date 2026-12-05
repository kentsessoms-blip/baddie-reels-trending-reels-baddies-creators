import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import ReelsFeedItem from "@/components/reels/branded/ReelsFeedItem";
import VibesActionSheet from "@/components/vibes/feed/VibesActionSheet";
import ReelsMoreSheet from "@/components/reels/branded/ReelsMoreSheet";
import TipButton from "@/components/reelstv/tips/TipButton";
import useReelSwipe from "@/components/reelstv/useReelSwipe";
// The reel card's frame, playback and action rail styles travel with the
// player, so a viewer who never opened /reels still gets the same card.
import "@/components/vibes/feed/VibesFeed.css";
import "@/components/reels/branded/reels-brand.css";
import "@/components/reels/branded/reels-mobile.css";

// Full-screen vertical player, opened from a homepage reel card.
//
// It renders the same reel card the /reels feed uses, so watching, liking,
// saving, following, commenting, sharing and reporting all work here with the
// real server functions — the viewer never leaves the page they tapped from.
// It is portalled to <body>: the mobile route transition wraps pages in a
// transformed element, and a fixed overlay inside that would not cover the
// screen.
export default function ReelsTvPlayer({ items, startId, user, onClose }) {
  // The tapped reel comes first, then the rest of the feed in its own order.
  const ordered = useMemo(() => {
    const index = items.findIndex((reel) => reel.id === startId);
    return index > 0 ? [items[index], ...items.slice(0, index), ...items.slice(index + 1)] : items;
  }, [items, startId]);

  const scroll = useRef(null);
  const [active, setActive] = useState(0);
  const [action, setAction] = useState(null);
  const [more, setMore] = useState(null);
  const [moved, setMoved] = useState(false);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    scroll.current?.focus();
    // Any movement (a touch swipe included) retires the swipe hint.
    const root = scroll.current;
    const hideHint = () => setMoved(true);
    root?.addEventListener("scroll", hideHint, { passive: true });
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      root?.removeEventListener("scroll", hideHint);
    };
  }, [onClose]);

  // Only the card filling the screen plays.
  useEffect(() => {
    const root = scroll.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          setActive(Number(entry.target.dataset.index));
        }
      }),
      { root, threshold: [0.6] }
    );
    root.querySelectorAll("[data-br-item]").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [ordered]);

  const goTo = (index) => {
    const root = scroll.current;
    const target = root?.querySelector(`[data-index="${index}"]`);
    if (!root || !target) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.scrollTo({
      top: root.scrollTop + target.getBoundingClientRect().top - root.getBoundingClientRect().top,
      behavior: reduce ? "instant" : "smooth",
    });
  };

  // Moves exactly one reel, never past either end of the collection.
  const step = (delta) => {
    if (!delta) return;
    setMoved(true);
    goTo(Math.max(0, Math.min(ordered.length - 1, active + delta)));
  };

  useReelSwipe({ rootRef: scroll, onStep: step, enabled: ordered.length > 1 });

  const onKeyDown = (event) => {
    const delta = ["ArrowDown", "PageDown"].includes(event.key) ? 1 : ["ArrowUp", "PageUp"].includes(event.key) ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    step(delta);
  };

  const onAction = (type, vibe) => {
    if (type === "more") {
      setMore(vibe);
      return;
    }
    setAction({ type, vibe });
  };

  // The reel filling the screen: its creator is who a tip is for.
  const activeReel = ordered[active] || null;

  return createPortal(
    <div className="rtv-player" role="dialog" aria-modal="true" aria-label="Baddie Reels player">
      <div className="br-shell">
        <div className="br-stage">
          <div
            ref={scroll}
            className="br-scroll"
            tabIndex={0}
            onKeyDown={onKeyDown}
            aria-label="Reels, one per screen"
          >
            {ordered.map((reel, index) => (
              <ReelsFeedItem
                key={reel.id}
                vibe={reel}
                index={index}
                active={active === index}
                user={user}
                onAction={onAction}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="rtv-player-bar">
        <button type="button" onClick={onClose} className="rtv-player-btn" aria-label="Close player">
          <X size={18} aria-hidden="true" />
        </button>
        <p className="rtv-player-count" aria-live="polite">
          {active + 1} / {ordered.length}
        </p>
        {activeReel?.creator?.username && (
          <TipButton
            username={activeReel.creator.username}
            displayName={activeReel.creator.display_name}
            viewer={user}
            reelId={activeReel.id}
            compact
          />
        )}
      </div>

      {ordered.length > 1 && !moved && (
        <p className="rtv-player-hint" aria-hidden="true">Swipe up for the next reel</p>
      )}

      <VibesActionSheet
        elevated
        action={action}
        user={user}
        onClose={() => setAction(null)}
        onAction={onAction}
      />
      {more && (
        <ReelsMoreSheet elevated key={more.id} vibe={more} user={user} onClose={() => setMore(null)} />
      )}
    </div>,
    document.body
  );
}