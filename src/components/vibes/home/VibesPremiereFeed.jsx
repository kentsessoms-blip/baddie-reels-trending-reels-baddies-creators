import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Home, Play, Plus, Bell, UserRound, Loader2, MessageCircle, Search, X } from "lucide-react";
import VibesSnapFeed from "@/components/vibes/feed/VibesSnapFeed";
import VibesFeedState from "@/components/vibes/feed/VibesFeedState";
import VibesFeedPreview from "@/components/vibes/home/VibesFeedPreview";
import VibesDesktopSidebar from "@/components/vibes/home/VibesDesktopSidebar";
import VibesActionRail from "@/components/vibes/feed/VibesActionRail";
import VibesPromoToast from "@/components/vibes/home/VibesPromoToast";
import VibesContentTabs from "@/components/vibes/feed/VibesContentTabs";
import VibesPostsGrid from "@/components/vibes/feed/VibesPostsGrid";
import VibesTabEmpty from "@/components/vibes/feed/VibesTabEmpty";
import { base44 } from "@/api/base44Client";

export default function VibesPremiereFeed({ feed, failed, tab, onTab, contentTab, onContentTab, theme, onTheme, search, onSearch, user, creating, action, focusedVibeId, onCreate, onAction, onNotifications, unreadCount = 0, activityOpen = false, unreadMessages = 0, onSearchTag, hasMore, loadingMore, onLoadMore }) {
  const [activeVibe, setActiveVibe] = useState(null);
  const account = (path) => user ? path : `/login?returnTo=${encodeURIComponent(path)}`;
  const hasItems = !feed.isPending && !failed && feed.items.length > 0;
  const tabs = [["for_you", "For You"], ["newest", "Newest"], ["trending", "Trending"]];
  const chips = [["all", "All"], ["lifestyle", "Lifestyle"], ["business", "Business"], ["beauty", "Beauty"]];
  // Sorting, categories and search all describe the videos the Posts and Videos
  // tabs show. Reposts and Tagged carry no such dataset in this app, so the
  // controls that would filter nothing are not offered while they are open.
  const sortable = contentTab === "posts" || contentTab === "videos";
  let panel;
  if (!sortable) panel = <VibesTabEmpty tab={contentTab} />;
  else if (hasItems) panel = contentTab === "videos"
    ? <VibesSnapFeed key={`${contentTab}-${tab}`} items={feed.items} tab={tab} user={user} blocked={creating || !!action} focusedVibeId={focusedVibeId} onAction={onAction} onSearchTag={onSearchTag} onActiveChange={setActiveVibe} />
    : <VibesPostsGrid items={feed.items} user={user} onWatch={(vibe) => onAction("watch", vibe)} hasMore={hasMore} loadingMore={loadingMore} onLoadMore={onLoadMore} />;
  else if (contentTab === "posts" || feed.isPending || failed || feed.data?.restricted || search) panel = <VibesFeedState loading={feed.isPending} error={failed} restricted={feed.data?.restricted} trending={tab === "trending"} search={search} onRetry={feed.refetch} onCreate={onCreate} />;
  else panel = <VibesFeedPreview theme={theme} onCreate={onCreate} />;
  return <section id="live-vibes" className="vp-live">
    <VibesDesktopSidebar tab={tab} onTab={onTab} contentTab={contentTab} onContentTab={onContentTab} theme={theme} onTheme={onTheme} search={search} onSearch={onSearch} user={user} onCreate={onCreate} onNotifications={onNotifications} unreadCount={unreadCount} activityOpen={activityOpen} unreadMessages={unreadMessages} />
    <div className="vp-controls vp-controls-mobile">
      <div className="vp-feed-brand">Baddie<span className="vp-feed-brand-accent">Vibes</span></div>
      <VibesContentTabs value={contentTab} onChange={onContentTab} />
      <div className="vp-controls-row">
        {sortable && <div className="vp-tabs" role="tablist" aria-label="BaddieVibes feeds">
          {tabs.map(([key, label]) => <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => onTab(key)} className={tab === key ? "vp-tab vp-tab-on" : "vp-tab"}>{label}</button>)}
        </div>}
        {sortable && <span className="vp-cue">Watch. Swipe. Create.</span>}
        <button type="button" className="vp-create-btn" onClick={onCreate}><Plus />Create</button>
      </div>
      {sortable && <div className="vp-controls-row">
        <div className="vp-chips" role="group" aria-label="Filter by category">
          {chips.map(([key, label]) => <button key={key} type="button" onClick={() => onTheme(key)} aria-pressed={theme === key} className={theme === key ? "vp-chip vp-chip-on" : "vp-chip"}>{label}</button>)}
        </div>
        <label className="vp-search-compact">
          <span className="sr-only">Search BaddieVibes</span>
          <Search className="vp-search-icon" />
          <input type="search" value={search} onChange={(e) => onSearch(e.target.value)} maxLength={60} placeholder="Search creators, captions or #hashtags" aria-label="Search creators, captions or #hashtags" />
          {search && <button type="button" onClick={() => onSearch("")} aria-label="Clear search" className="vp-search-clear"><X className="h-4 w-4" /></button>}
        </label>
      </div>}
    </div>
    <div className="vp-feed-wrap">
      <div className="vp-feed-card">{panel}</div>
      {sortable && !failed && hasMore && <div className="vp-load-more"><button type="button" className="vf-pill" onClick={onLoadMore} disabled={loadingMore}>{loadingMore ? <><Loader2 className="h-4 w-4 animate-spin" />Loading more</> : "Load more"}</button></div>}
    </div>
    <aside className="vp-desktop-rail">{activeVibe && <VibesActionRail vibe={activeVibe} user={user} active onAction={onAction} />}</aside>
    <nav className="vp-bottom-nav" aria-label="Main navigation"><Link to="/"><Home /><span>Home</span></Link><a className="vp-active" href="#live-vibes"><Play /><span>Vibes</span></a><button type="button" className="vp-nav-create" onClick={onCreate} aria-label="Create a BaddieVibe"><Plus /></button><button type="button" className="vp-nav-bell" onClick={() => user ? onNotifications() : base44.auth.redirectToLogin(window.location.href)} aria-label={unreadCount > 0 ? `Activity — ${unreadCount} new` : "Activity"}><Bell /><span>Activity{unreadCount > 0 ? ` (${unreadCount > 9 ? "9+" : unreadCount})` : ""}</span></button><Link to={account("/messages")} className="vp-nav-bell" aria-label={unreadMessages > 0 ? `Messages — ${unreadMessages} unread` : "Messages"}><MessageCircle /><span>Messages{unreadMessages > 0 ? ` (${unreadMessages > 9 ? "9+" : unreadMessages})` : ""}</span></Link><Link to={account("/dashboard?tab=profile")}><UserRound /><span>Profile</span></Link></nav>
    <VibesPromoToast user={user} />
  </section>;
}