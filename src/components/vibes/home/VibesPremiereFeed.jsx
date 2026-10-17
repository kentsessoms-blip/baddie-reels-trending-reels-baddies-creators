import React from "react";
import { Link } from "react-router-dom";
import { Home, Play, Plus, Bell, UserRound, Loader2 } from "lucide-react";
import VibesSnapFeed from "@/components/vibes/feed/VibesSnapFeed";
import VibesFeedState from "@/components/vibes/feed/VibesFeedState";
import VibesFeedPreview from "@/components/vibes/home/VibesFeedPreview";
import VibesSearchBar from '@/components/vibes/home/VibesSearchBar';
import { base44 } from "@/api/base44Client";

export default function VibesPremiereFeed({ feed, failed, tab, onTab, theme, onTheme, search, onSearch, user, creating, action, focusedVibeId, onCreate, onAction, onNotifications, onSearchTag, hasMore, loadingMore, onLoadMore }) {
  const account = (path) => user ? path : `/login?returnTo=${encodeURIComponent(path)}`;
  const hasItems = !feed.isPending && !failed && feed.items.length > 0;
  const showEmptyMessage = !feed.isPending && !failed && !feed.data?.restricted && feed.items.length === 0;
  return <section id="live-vibes" className="vp-section vp-live">
    <VibesSearchBar id="vibes-feed-search" search={search} onSearch={onSearch} />
    <div className="vp-feed-filters">
      <div className="vp-tabs" role="tablist" aria-label="BaddieVibes feeds">
        <button type="button" className={tab === "for_you" ? "vp-tab vp-tab-on" : "vp-tab"} onClick={() => onTab("for_you")}>For You</button><span>|</span>
        <button type="button" className={tab === "newest" ? "vp-tab vp-tab-on" : "vp-tab"} onClick={() => onTab("newest")}>Newest</button><span>|</span>
        <button type="button" className={tab === "trending" ? "vp-tab vp-tab-on" : "vp-tab"} onClick={() => onTab("trending")}>Trending</button>
      </div>
      <div className="vp-themes" role="group" aria-label="Filter by theme">
        {["all", "lifestyle", "business", "beauty"].map((item) => <button key={item} type="button" onClick={() => onTheme(item)} className={theme === item ? "vp-theme vp-theme-on" : "vp-theme"}>{item}</button>)}
      </div>
    </div>
    <div className="vp-feed-wrap">
      <div className="vp-feed-card">{hasItems ? <VibesSnapFeed key={tab} items={feed.items} tab={tab} user={user} blocked={creating || !!action} focusedVibeId={focusedVibeId} onAction={onAction} onSearchTag={onSearchTag} /> : feed.isPending || failed || feed.data?.restricted || search ? <VibesFeedState loading={feed.isPending} error={failed} restricted={feed.data?.restricted} trending={tab === "trending"} search={search} onRetry={feed.refetch} onCreate={onCreate} /> : <VibesFeedPreview theme={theme} />}</div>
      {showEmptyMessage && <aside className="vp-feed-state"><p>{search ? `No results for "${search}".` : tab === "trending" ? "No trending vibes yet." : "No vibes yet. Be the first."}</p>{search ? <button type="button" className="vp-cta" onClick={() => onSearch("")}>Clear search</button> : <button type="button" className="vp-cta" onClick={onCreate}>Create a vibe</button>}</aside>}
      {!failed && hasMore && <div className="mt-4 flex justify-center"><button type="button" className="vf-pill" onClick={onLoadMore} disabled={loadingMore}>{loadingMore ? <><Loader2 className="h-4 w-4 animate-spin" />Loading more</> : "Load more"}</button></div>}
    </div>
    <nav className="vp-bottom-nav" aria-label="Main navigation"><Link to="/"><Home />Home</Link><a className="vp-active" href="#live-vibes"><Play />Vibes</a><button type="button" onClick={onCreate}><Plus /></button><button type="button" onClick={() => user ? onNotifications() : base44.auth.redirectToLogin(window.location.href)}><Bell />Activity</button><Link to={account("/dashboard?tab=profile")}><UserRound />Profile</Link></nav>
  </section>;
}