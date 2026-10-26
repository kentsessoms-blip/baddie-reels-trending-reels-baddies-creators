import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Home, Play, Plus, Bell, UserRound, Loader2, MessageCircle, Search, X } from "lucide-react";
import VibesSnapFeed from "@/components/vibes/feed/VibesSnapFeed";
import VibesFeedState from "@/components/vibes/feed/VibesFeedState";
import VibesFeedPreview from "@/components/vibes/home/VibesFeedPreview";
import VibesDesktopSidebar from "@/components/vibes/home/VibesDesktopSidebar";
import VibesActionRail from "@/components/vibes/feed/VibesActionRail";
import VibesPromoToast from "@/components/vibes/home/VibesPromoToast";
import { base44 } from "@/api/base44Client";

export default function VibesPremiereFeed({ feed, failed, tab, onTab, theme, onTheme, search, onSearch, user, creating, action, focusedVibeId, onCreate, onAction, onNotifications, unreadCount = 0, activityOpen = false, onMessages, unreadMessages = 0, messagesOpen = false, onSearchTag, hasMore, loadingMore, onLoadMore }) {
  const [activeVibe, setActiveVibe] = useState(null);
  const account = (path) => user ? path : `/login?returnTo=${encodeURIComponent(path)}`;
  const hasItems = !feed.isPending && !failed && feed.items.length > 0;
  const tabs = [["for_you", "For You"], ["newest", "Newest"], ["trending", "Trending"]];
  const chips = [["all", "All"], ["lifestyle", "Lifestyle"], ["business", "Business"], ["beauty", "Beauty"]];
  return <section id="live-vibes" className="vp-live">
    <VibesDesktopSidebar tab={tab} onTab={onTab} theme={theme} onTheme={onTheme} search={search} onSearch={onSearch} user={user} onCreate={onCreate} onNotifications={onNotifications} unreadCount={unreadCount} activityOpen={activityOpen} onMessages={onMessages} unreadMessages={unreadMessages} messagesOpen={messagesOpen} />
    <div className="vp-controls vp-controls-mobile">
      <div className="vp-feed-brand">Baddie<span className="vp-feed-brand-accent">Vibes</span></div>
      <div className="vp-controls-row">
        <div className="vp-tabs" role="tablist" aria-label="BaddieVibes feeds">
          {tabs.map(([key, label]) => <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => onTab(key)} className={tab === key ? "vp-tab vp-tab-on" : "vp-tab"}>{label}</button>)}
        </div>
        <span className="vp-cue">Watch. Swipe. Create.</span>
        <button type="button" className="vp-create-btn" onClick={onCreate}><Plus />Create</button>
      </div>
      <div className="vp-controls-row">
        <div className="vp-chips" role="group" aria-label="Filter by category">
          {chips.map(([key, label]) => <button key={key} type="button" onClick={() => onTheme(key)} aria-pressed={theme === key} className={theme === key ? "vp-chip vp-chip-on" : "vp-chip"}>{label}</button>)}
        </div>
        <label className="vp-search-compact">
          <span className="sr-only">Search BaddieVibes</span>
          <Search className="vp-search-icon" />
          <input type="search" value={search} onChange={(e) => onSearch(e.target.value)} maxLength={60} placeholder="Search creators, captions or #hashtags" aria-label="Search creators, captions or #hashtags" />
          {search && <button type="button" onClick={() => onSearch("")} aria-label="Clear search" className="vp-search-clear"><X className="h-4 w-4" /></button>}
        </label>
      </div>
    </div>
    <div className="vp-feed-wrap">
      <div className="vp-feed-card">{hasItems ? <VibesSnapFeed key={tab} items={feed.items} tab={tab} user={user} blocked={creating || !!action} focusedVibeId={focusedVibeId} onAction={onAction} onSearchTag={onSearchTag} onActiveChange={setActiveVibe} /> : feed.isPending || failed || feed.data?.restricted || search ? <VibesFeedState loading={feed.isPending} error={failed} restricted={feed.data?.restricted} trending={tab === "trending"} search={search} onRetry={feed.refetch} onCreate={onCreate} /> : <VibesFeedPreview theme={theme} onCreate={onCreate} />}</div>
      {!failed && hasMore && <div className="vp-load-more"><button type="button" className="vf-pill" onClick={onLoadMore} disabled={loadingMore}>{loadingMore ? <><Loader2 className="h-4 w-4 animate-spin" />Loading more</> : "Load more"}</button></div>}
    </div>
    <aside className="vp-desktop-rail">{activeVibe && <VibesActionRail vibe={activeVibe} user={user} active onAction={onAction} />}</aside>
    <nav className="vp-bottom-nav" aria-label="Main navigation"><Link to="/"><Home /><span>Home</span></Link><a className="vp-active" href="#live-vibes"><Play /><span>Vibes</span></a><button type="button" className="vp-nav-create" onClick={onCreate} aria-label="Create a BaddieVibe"><Plus /></button><button type="button" className="vp-nav-bell" onClick={() => user ? onNotifications() : base44.auth.redirectToLogin(window.location.href)} aria-label={unreadCount > 0 ? `Activity — ${unreadCount} new` : "Activity"}><Bell /><span>Activity{unreadCount > 0 ? ` (${unreadCount > 9 ? "9+" : unreadCount})` : ""}</span></button><button type="button" className="vp-nav-bell" onClick={() => user ? onMessages?.() : base44.auth.redirectToLogin(window.location.href)} aria-label={unreadMessages > 0 ? `Messages — ${unreadMessages} unread` : "Messages"}><MessageCircle /><span>Messages{unreadMessages > 0 ? ` (${unreadMessages > 9 ? "9+" : unreadMessages})` : ""}</span></button><Link to={account("/dashboard?tab=profile")}><UserRound /><span>Profile</span></Link></nav>
    <VibesPromoToast user={user} />
  </section>;
}