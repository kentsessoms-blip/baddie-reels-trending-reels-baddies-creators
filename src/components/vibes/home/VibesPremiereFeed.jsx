import React from "react";
import { Link } from "react-router-dom";
import { Home, Play, Plus, Bell, Search, UserRound } from "lucide-react";
import VibesSnapFeed from "@/components/vibes/feed/VibesSnapFeed";
import VibesFeedState from "@/components/vibes/feed/VibesFeedState";
import { base44 } from "@/api/base44Client";

export default function VibesPremiereFeed({ feed, failed, tab, onTab, theme, onTheme, search, onSearch, user, creating, action, focusedVibeId, onCreate, onAction, onNotifications }) {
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
      <label className="relative mt-3 block w-full sm:mx-auto sm:max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
        <input value={search} onChange={(event) => onSearch(event.target.value)} maxLength={60} placeholder="Search creators or #hashtags" className="min-h-11 w-full rounded-full border border-white/15 bg-black/30 py-2 pl-10 pr-4 text-sm text-white placeholder:text-white/40" />
      </label>
    </div>
    <div className="vp-feed-wrap">
      <div className="vp-feed-card">{hasItems ? <VibesSnapFeed key={tab} items={feed.items} tab={tab} user={user} blocked={creating || !!action} focusedVibeId={focusedVibeId} onAction={onAction} /> : <VibesFeedState loading={feed.isPending} error={failed} restricted={feed.data?.restricted} trending={tab === "trending"} onRetry={feed.refetch} onCreate={onCreate} />}</div>
      {showEmptyMessage && <aside className="vp-feed-state"><p>{tab === "trending" ? "No trending vibes yet." : "No vibes yet. Be the first."}</p><button type="button" className="vp-cta" onClick={onCreate}>Create a vibe</button></aside>}
    </div>
    <nav className="vp-bottom-nav" aria-label="Main navigation"><Link to="/"><Home />Home</Link><a className="vp-active" href="#live-vibes"><Play />Vibes</a><button type="button" onClick={onCreate}><Plus /></button><button type="button" onClick={() => user ? onNotifications() : base44.auth.redirectToLogin(window.location.href)}><Bell />Activity</button><Link to={account("/dashboard?tab=profile")}><UserRound />Profile</Link></nav>
  </section>;
}