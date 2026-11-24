import React, { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import VibesPostTile from "@/components/vibes/feed/VibesPostTile";
import VibesDiscoveryCard from "@/components/vibes/feed/VibesDiscoveryCard";

// The Posts tab of Baddie Reels: the same public, approved and playable vibes the
// Videos feed serves, laid out as the compact square grid the reference uses.
// Pagination is the feed's own next page, requested when this grid's own scroll
// nears the end — the desktop layout hides the shared Load-more button, so the
// grid cannot depend on it.
export default function VibesPostsGrid({ items, user, onWatch, hasMore, loadingMore, onLoadMore, category = "posts", discovery = false }) {
  const scroller = useRef(null);
  const sentinel = useRef(null);
  const load = useRef(onLoadMore);
  const busy = useRef(false);
  useEffect(() => { load.current = onLoadMore; });
  useEffect(() => { if (!loadingMore) busy.current = false; }, [loadingMore]);
  useEffect(() => {
    const root = discovery ? scroller.current?.closest(".vd-main") : scroller.current;
    const node = sentinel.current;
    if (!root || !node || !hasMore) return;
    const observer = new IntersectionObserver((entries) => {
      if (busy.current || !entries.some((entry) => entry.isIntersecting)) return;
      busy.current = true;
      load.current?.();
    }, { root, rootMargin: "240px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, items.length, discovery]);

  return <div ref={scroller} className={`vp-posts-scroll vp-grid-${category}`} role="tabpanel" aria-label={`Baddie Reels ${category}`}>
    <div className="vp-posts-grid">
      {items.map((vibe) => discovery
        ? <VibesDiscoveryCard key={vibe.id} vibe={vibe} user={user} onWatch={onWatch} />
        : <VibesPostTile key={vibe.id} vibe={vibe} user={user} onWatch={onWatch} />)}
    </div>
    {hasMore && <div ref={sentinel} className="vp-posts-more" role="status">
      {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
      <span className="sr-only">{loadingMore ? "Loading more posts" : "More posts"}</span>
    </div>}
  </div>;
}