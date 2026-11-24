import React from "react";
import { Loader2 } from "lucide-react";
import VibesDesktopSidebar from "@/components/vibes/home/VibesDesktopSidebar";
import VibesContentTabs from "@/components/vibes/feed/VibesContentTabs";
import VibesPostsGrid from "@/components/vibes/feed/VibesPostsGrid";
import VibesFeedState from "@/components/vibes/feed/VibesFeedState";
import VibesTabEmpty from "@/components/vibes/feed/VibesTabEmpty";
import VibesPromoToast from "@/components/vibes/home/VibesPromoToast";


export default function VibesDiscoveryFeed(props) {
  const { feed, failed, tab, onTab, contentTab, onContentTab, theme, onTheme, search, user, onCreate, onAction, hasMore, loadingMore, onLoadMore } = props;
  const sortable = contentTab === "posts" || contentTab === "videos";
  let panel;
  if (feed.isPending || failed || feed.data?.restricted) panel = <VibesFeedState loading={feed.isPending} error={failed} restricted={feed.data?.restricted} onRetry={feed.refetch} />;
  else if (feed.items.length || hasMore) panel = <VibesPostsGrid key={contentTab} discovery category={contentTab} items={feed.items} user={user} onWatch={(vibe) => onAction("watch", vibe)} hasMore={hasMore} loadingMore={loadingMore} onLoadMore={onLoadMore} />;
  else if (!sortable && !search && theme === "all") panel = <VibesTabEmpty tab={contentTab} user={user} />;
  else panel = <VibesFeedState trending={tab === "trending"} search={search} onCreate={onCreate} />;
  return <section id="live-vibes" className="vp-live vp-discovery">
    <VibesDesktopSidebar {...props} />
    <div className="vd-main">
      <header className="vd-heading">
        <div><p>BADDIEVIBES</p><h1>Discover your next vibe.</h1><span>Real creators. Fresh perspectives. Your world.</span></div>
        <button type="button" className="vp-create-btn" onClick={onCreate}>Create a vibe</button>
      </header>
      <div className="vd-toolbar">
        <VibesContentTabs value={contentTab} onChange={onContentTab} />
        {sortable && <div className="vd-sort" role="tablist" aria-label="Baddie Reels feeds">
          {[["for_you", "For You"], ["newest", "Newest"], ["trending", "Trending"]].map(([key, label]) => <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => onTab(key)} className={tab === key ? "vd-sort-on" : ""}>{label}</button>)}
        </div>}
      </div>
      {sortable && <div className="vd-categories" role="group" aria-label="Filter by category">
        {[["all", "All"], ["lifestyle", "Lifestyle"], ["business", "Business"], ["beauty", "Beauty"]].map(([key, label]) => <button key={key} type="button" aria-pressed={theme === key} className={theme === key ? "vp-chip vp-chip-on" : "vp-chip"} onClick={() => onTheme(key)}>{label}</button>)}
      </div>}
      <div className="vd-results">{panel}</div>
      {!failed && hasMore && <div className="vd-more"><button className="vf-pill" type="button" disabled={loadingMore} onClick={() => onLoadMore()}>{loadingMore ? <><Loader2 className="h-4 w-4 animate-spin" />Loading more</> : "Load more"}</button></div>}
      <VibesPromoToast user={user} />
    </div>
  </section>;
}