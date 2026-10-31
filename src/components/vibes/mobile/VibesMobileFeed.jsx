import React, { useEffect, useState } from "react";
import VibesContentTabs from "@/components/vibes/feed/VibesContentTabs";
import VibesMobileBottomBar from "@/components/vibes/mobile/VibesMobileBottomBar";
import VibesMobileFiltersSheet from "@/components/vibes/mobile/VibesMobileFiltersSheet";
import VibesMobilePanel from "@/components/vibes/mobile/VibesMobilePanel";
import VibesMobileTopBar from "@/components/vibes/mobile/VibesMobileTopBar";
import "@/components/vibes/mobile/vibes-mobile-watch.css";

// The mobile BaddieVibes watch screen: compact header, one compact feed selector,
// one dominant video, slim bottom bar. Secondary browsing modes, categories and
// search live in the sheet. Used only under 1024px — the desktop three-zone
// layout keeps its own markup and styles.
const FEEDS = [["for_you", "For You"], ["newest", "Newest"], ["trending", "Trending"]];

export default function VibesMobileFeed({ feed, failed, tab, onTab, contentTab, onContentTab, theme, onTheme, search, onSearch, user, creating, action, focusedVibeId, onCreate, onAction, onNotifications, unreadCount = 0, unreadMessages = 0, onSearchTag, hasMore, loadingMore, onLoadMore }) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  // A hidden tab must not keep playing audio: the player pauses with the shell.
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);
  const sortable = contentTab === "posts" || contentTab === "videos";
  const watch = contentTab === "videos";
  const filterCount = (theme !== "all" ? 1 : 0) + (search ? 1 : 0) + (contentTab !== "videos" ? 1 : 0);
  return <section id="live-vibes" className="vp-live vm-shell" data-view={watch ? "watch" : "grid"}>
    <VibesMobileTopBar filtersOpen={filtersOpen} filterCount={filterCount} onOpenFilters={() => setFiltersOpen(true)} onCreate={onCreate} onNotifications={onNotifications} unreadActivity={unreadCount} user={user} />
    {sortable && <div className="vm-sortbar" role="tablist" aria-label="BaddieVibes feeds">
      {FEEDS.map(([key, label]) => <button
        key={key}
        type="button"
        role="tab"
        aria-selected={tab === key}
        onClick={() => onTab(key)}
        className={tab === key ? "vm-sort vm-sort-on" : "vm-sort"}
      >{label}</button>)}
    </div>}
    {!watch && <VibesContentTabs value={contentTab} onChange={onContentTab} className="vm-content-tabs" />}
    <div className="vp-feed-wrap">
      <div className="vp-feed-card">
        <VibesMobilePanel
          feed={feed}
          failed={failed}
          tab={tab}
          contentTab={contentTab}
          theme={theme}
          search={search}
          user={user}
          blocked={creating || !!action || filtersOpen || hidden}
          focusedVibeId={focusedVibeId}
          onAction={onAction}
          onSearchTag={onSearchTag}
          onCreate={onCreate}
          hasMore={hasMore}
          loadingMore={loadingMore}
          onLoadMore={onLoadMore}
        />
      </div>
    </div>
    <VibesMobileBottomBar
      user={user}
      onCreate={onCreate}
      onNotifications={onNotifications}
      unreadActivity={unreadCount}
      unreadMessages={unreadMessages}
    />
    <VibesMobileFiltersSheet
      open={filtersOpen}
      onOpenChange={setFiltersOpen}
      contentTab={contentTab}
      onContentTab={onContentTab}
      tab={tab}
      onTab={onTab}
      theme={theme}
      onTheme={onTheme}
      search={search}
      onSearch={onSearch}
      sortable={sortable}
    />
  </section>;
}