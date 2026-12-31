import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, RefreshCw, Plus } from "lucide-react";
import ShortCard from "@/components/shorts/ShortCard";
import { shortsCall, deviceType } from "@/lib/shorts";

// Vertical snap feed with ONE autoplaying video.
// - Only the visible card plays; off-screen cards are paused and unwatched
//   neighbours are unmounted so downloads cancel.
// - Playback pauses when the tab/app is backgrounded.
// - Arrow / Page / Space / M keys navigate and control sound.

const TABS = [
  { id: "for_you", label: "For You" },
  { id: "following", label: "Following" },
  { id: "trending", label: "Trending" },
];

export default function ShortsFeed({ access }) {
  const [tab, setTab] = useState("for_you");
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [backgrounded, setBackgrounded] = useState(false);
  const [paused, setPaused] = useState(false);
  const [note, setNote] = useState(null);

  const scrollRef = useRef(null);

  const load = useCallback(
    async (nextTab, nextCursor, replace) => {
      replace ? setLoading(true) : setLoadingMore(true);
      try {
        const data = await shortsCall("getShortsFeed", {
          tab: nextTab,
          cursor: nextCursor || undefined,
          limit: 10,
          device_type: deviceType(),
        });
        if (data?.restricted) {
          setNote(data.reason);
          setItems([]);
        } else {
          setNote(null);
          setItems((prev) => (replace ? data.items || [] : [...prev, ...(data.items || [])]));
          setCursor(data.next_cursor || null);
          setHasMore(!!data.has_more);
          if (replace) {
            setActiveIndex(0);
            scrollRef.current?.scrollTo({ top: 0 });
          }
        }
      } catch {
        setNote("unavailable");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    []
  );

  useEffect(() => {
    load(tab, null, true);
  }, [tab, load]);

  useEffect(() => {
    const onHidden = () => setBackgrounded(document.hidden);
    document.addEventListener("visibilitychange", onHidden);
    return () => document.removeEventListener("visibilitychange", onHidden);
  }, []);

  // Active item tracking — the only card allowed to play.
  useEffect(() => {
    const root = scrollRef.current;
    if (!root || !items.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            setActiveIndex(Number(entry.target.dataset.index));
            setPaused(false);
          }
        });
      },
      { root, threshold: [0.6] }
    );
    root.querySelectorAll("[data-short-item]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  const goTo = (index) => {
    const root = scrollRef.current;
    if (!root) return;
    const clamped = Math.max(0, Math.min(items.length - 1, index));
    const child = root.querySelector(`[data-short-item][data-index="${clamped}"]`);
    child?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (clamped >= items.length - 2 && hasMore && !loadingMore) load(tab, cursor, false);
  };

  const onKeyDown = (event) => {
    if (["ArrowDown", "PageDown", "ArrowRight"].includes(event.key)) {
      event.preventDefault();
      goTo(activeIndex + 1);
    } else if (["ArrowUp", "PageUp", "ArrowLeft"].includes(event.key)) {
      event.preventDefault();
      goTo(activeIndex - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goTo(items.length - 1);
    } else if (event.key === "m" || event.key === "M") {
      setMuted((m) => !m);
    } else if (event.key === " " || event.key === "k") {
      event.preventDefault();
      setPaused((p) => !p);
    }
  };

  const onEvents = useCallback(
    (events) => {
      const short = items[activeIndex];
      if (!short) return;
      shortsCall("recordShortEvent", {
        short_id: short.id,
        events,
        surface: tab,
        device_type: deviceType(),
      }).catch(() => {});
    },
    [items, activeIndex, tab]
  );

  return (
    <div className="shorts-viewport relative flex h-[100dvh] flex-col bg-black text-white">
      <header className="shorts-safe-top z-30 flex items-center justify-between gap-2 border-b border-white/10 bg-black/70 px-3 backdrop-blur">
        <div className="flex min-w-0 flex-1 items-center gap-1.5" role="tablist" aria-label="Feeds">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] font-bold transition ${
                tab === t.id ? "bg-fuchsia-500 text-white" : "text-white/60 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => load(tab, null, true)}
            aria-label="Refresh feed"
            className="rounded-full border border-white/15 p-2 text-white/70 hover:text-white"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          {access?.entitlement?.can_upload && (
            <Link
              to="/shorts/create"
              className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-2 text-[12px] font-bold text-black"
            >
              <Plus className="h-3.5 w-3.5" /> Create
            </Link>
          )}
        </div>
      </header>

      <div
        ref={scrollRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
        aria-label="Baddie Reels feed"
        className="shorts-scroll flex-1 focus:outline-none focus-visible:ring-1 focus-visible:ring-fuchsia-400"
      >
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-white/50" />
          </div>
        ) : items.length ? (
          <>
            {items.map((short, index) => (
              <ShortCard
                key={short.id}
                short={short}
                index={index}
                activeIndex={activeIndex}
                backgrounded={backgrounded || (paused && index === activeIndex)}
                muted={muted}
                onToggleSound={() => setMuted((m) => !m)}
                onEvents={onEvents}
              />
            ))}
            {hasMore && (
              <button
                type="button"
                onClick={() => load(tab, cursor, false)}
                className="mx-auto my-4 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white/70"
              >
                {loadingMore ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} Load more
              </button>
            )}
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
            <p className="text-sm font-semibold text-white/80">
              {tab === "following" ? "No Baddie Reels from people you follow yet." : "Nothing to show here yet."}
            </p>
            <p className="text-xs text-white/50">
              {note === "unavailable"
                ? "The feed couldn't load. Try refreshing."
                : tab === "trending"
                  ? "Trending needs more engagement before it fills up."
                  : "Published and approved Baddie Reels appear here."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}