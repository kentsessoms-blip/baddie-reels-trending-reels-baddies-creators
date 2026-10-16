import React from "react";
import { Link } from "react-router-dom";
import { Home, Play, Plus, Bell, Search, UserRound, X, Loader2 } from "lucide-react";
import VibesSnapFeed from "@/components/vibes/feed/VibesSnapFeed";
import VibesFeedState from "@/components/vibes/feed/VibesFeedState";
import { base44 } from "@/api/base44Client";

export default function VibesPremiereFeed({ feed, failed, tab, onTab, theme, onTheme, search, onSearch, user, creating, action, focusedVibeId, onCreate, onAction, onNotifications, onSearchTag, hasMore, loadingMore, onLoadMore }) {
  const account = (path) => user ? path : `/login?returnTo=${encodeURIComponent(path)}`;
  const hasItems = !feed.isPending && !failed && feed.items.length > 0;
  const showEmptyMessage = !feed.isPending && !failed && !feed.data?.restricted && feed.items.length === 0;
  return <section id="live-vibes" className="vp-section vp-live">
    <div className="vp-feed-filters">
      <div className="vp-tabs" role="tablist" aria-label="BaddieVibes feeds">
        <button type="button" className={tab === "for_you" ? "vp-tab vp-tab-on" : "vp-tab"} onClick={() => onTab("for_you")}>For You</button><span>|</span>
        <button type="button" className={tab === "newest" ? "vp-tab vp-tab-on" : "vp-tab"} onClick={() => onTab("newest")}>Newest</button><span>|</span>
        <button type="button" className={tab === "trending" ? "vp-tab vp-tab-on" : "vp-tab"} onClick={() => onTab("trending")}>Trending</button>
      </div>
      <div className="vp-themes" role="group" aria-label="Filter by theme">
        {["all", "lifestyle", "business", "beauty"].map((item) => <button key={item} type="button" onClick={() => onTheme(item)} className={theme === item ? "vp-theme vp-theme-on" : "vp-theme"}>{item}</button>)}
      </div>
      <label className="vp-search relative mt-3 block w-full sm:mx-auto sm:max-w-sm">
        <span className="sr-only">Search creators, captions or hashtags</span>
        <Search className="vp-search-icon pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
        <input type="search" value={search} onChange={(event) => onSearch(event.target.value)} maxLength={60} placeholder="Search creators, captions or hashtags" aria-label="Search creators, captions or hashtags" className="min-h-11 w-full rounded-full border border-white/15 bg-black/30 py-2 pl-10 pr-9 text-sm text-white placeholder:text-white/40" />
        {search && <button type="button" onClick={() => onSearch("")} aria-label="Clear search" className="vp-search-clear absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-white/50 hover:text-white"><X className="h-4 w-4" /></button>}
      </label>
    </div>
    <div className="vp-feed-wrap">
      <div className="vp-feed-card">{hasItems ? <VibesSnapFeed key={tab} items={feed.items} tab={tab} user={user} blocked={creating || !!action} focusedVibeId={focusedVibeId} onAction={onAction} onSearchTag={onSearchTag} /> : <VibesFeedState loading={feed.isPending} error={failed} restricted={feed.data?.restricted} trending={tab === "trending"} search={search} onRetry={feed.refetch} onCreate={onCreate} />}</div>
      {showEmptyMessage && <aside className="vp-feed-state"><p>{search ? `No results for "${search}".` : tab === "trending" ? "No trending vibes yet." : "No vibes yet. Be the first."}</p>{search ? <button type="button" className="vp-cta" onClick={() => onSearch("")}>Clear search</button> : <button type="button" className="vp-cta" onClick={onCreate}>Create a vibe</button>}</aside>}
      {hasItems && hasMore && <div className="mt-4 flex justify-center"><button type="button" className="vf-pill" onClick={onLoadMore} disabled={loadingMore}>{loadingMore ? <><Loader2 className="h-4 w-4 animate-spin" />Loading more</> : "Load more"}</button></div>}
    </div>
    <nav className="vp-bottom-nav" aria-label="Main navigation"><Link to="/"><Home />Home</Link><a className="vp-active" href="#live-vibes"><Play />Vibes</a><button type="button" onClick={onCreate}><Plus /></button><button type="button" onClick={() => user ? onNotifications() : base44.auth.redirectToLogin(window.location.href)}><Bell />Activity</button><Link to={account("/dashboard?tab=profile")}><UserRound />Profile</Link></nav>
  </section>;
}