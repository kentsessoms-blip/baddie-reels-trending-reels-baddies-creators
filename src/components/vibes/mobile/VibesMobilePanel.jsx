import React from "react";
import VibesFeedState from "@/components/vibes/feed/VibesFeedState";
import VibesPostsGrid from "@/components/vibes/feed/VibesPostsGrid";
import VibesSnapFeed from "@/components/vibes/feed/VibesSnapFeed";
import VibesTabEmpty from "@/components/vibes/feed/VibesTabEmpty";
import VibesFollowingEmpty from "@/components/vibes/feed/VibesFollowingEmpty";

// What the mobile shell shows. Videos plays the same authorized feed items in the
// existing one-at-a-time vertical player; Posts/Reposts/Tagged keep their own
// existing grid queries. Loading, error, empty and restricted states are the
// shared ones, so a failed request still says so instead of showing a blank.
export default function VibesMobilePanel({ feed, failed, tab, onTab, contentTab, theme, search, user, blocked, focusedVibeId, onAction, onSearchTag, onCreate, hasMore, loadingMore, onLoadMore }) {
  const watch = contentTab === "videos";
  const sortable = contentTab === "posts" || contentTab === "videos";
  const hasItems = !feed.isPending && !failed && !feed.data?.restricted && feed.items.length > 0;

  if (feed.isPending || failed || feed.data?.restricted) {
    return <VibesFeedState loading={feed.isPending} error={failed} restricted={feed.data?.restricted} onRetry={feed.refetch} />;
  }

  // Following shows only creators this member follows, so an empty result is a
  // real answer — it is never backfilled with the rest of the feed.
  if (tab === "following" && !hasItems && !hasMore) {
    return <VibesFollowingEmpty signedIn={!!user} onBrowse={() => onTab?.("for_you")} />;
  }

  if (watch) {
    if (!hasItems && !hasMore) return <VibesFeedState trending={tab === "trending"} search={search} onCreate={onCreate} />;
    return <VibesSnapFeed
      key={`watch-${tab}-${theme}-${search}`}
      items={feed.items}
      tab={tab}
      user={user}
      blocked={blocked}
      focusedVibeId={focusedVibeId}
      onAction={onAction}
      onSearchTag={onSearchTag}
      hasMore={hasMore}
      loadingMore={loadingMore}
      onLoadMore={onLoadMore}
    />;
  }

  if (hasItems || hasMore) {
    return <VibesPostsGrid
      key={contentTab}
      category={contentTab}
      items={feed.items}
      user={user}
      onWatch={(vibe) => onAction("watch", vibe)}
      hasMore={hasMore}
      loadingMore={loadingMore}
      onLoadMore={onLoadMore}
    />;
  }
  if (!sortable && !search && theme === "all") return <VibesTabEmpty tab={contentTab} user={user} />;
  return <VibesFeedState trending={tab === "trending"} search={search} onCreate={onCreate} />;
}