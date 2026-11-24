import React from "react";
import { Link } from "react-router-dom";
import { Home, Play, Plus, Bell, UserRound, Search } from "lucide-react";
import VibesSnapFeed from "@/components/vibes/feed/VibesSnapFeed";
import VibesFeedState from "@/components/vibes/feed/VibesFeedState";

export default function VibesPremiereFeed({ feed, failed, tab, onTab, theme, onTheme, search, onSearch, user, creating, action, focusedVibeId, onCreate, onAction }) {
  const account = (path) => user ? path : `/login?returnTo=${encodeURIComponent(path)}`;
  const items = search ? feed.items.filter((vibe) => {
    const q = search.toLowerCase();
    return (vibe.creator?.username || "").toLowerCase().includes(q) || (vibe.title || "").toLowerCase().includes(q) || (vibe.creator?.display_name || "").toLowerCase().includes(q);
  }) : feed.items;
  const hasItems = !feed.isPending && !failed && items.length > 0;
  const showEmptyMessage = !feed.isPending && !failed && !feed.data?.restricted && items.length === 0 && !search;
  return <section id="live-vibes" className="vp-section vp-live">
    <div className="vp-feed-filters">
      <div className="vp-tabs" role="tablist" aria-label="Baddie Reels feeds">
        <button type="button" className={tab === "newest" ? "vp-tab vp-tab-on" : "vp-tab"} onClick={() => onTab("newest")}>Newest</button><span>|</span>
        <button type="button" className={tab === "trending" ? "vp-tab vp-tab-on" : "vp-tab"} onClick={() => onTab("trending")}>Trending</button>
      </div>
      <div className="vp-themes" role="group" aria-label="Filter by theme">
        {["all", "lifestyle", "business", "beauty"].map((item) => <button key={item} type="button" onClick={() => onTheme(item)} className={theme === item ? "vp-theme vp-theme-on" : "vp-theme"}>{item}</button>)}
      </div>
      <div className="vp-search">
        <Search className="vp-search-icon" />
        <input type="search" value={search || ""} onChange={(e) => onSearch(e.target.value)} placeholder="Search creators, captions, hashtags" aria-label="Search Baddie Reels" />
      </div>
    </div>
    <div className="vp-feed-wrap">
      <div className="vp-feed-card">{hasItems ? <VibesSnapFeed key={tab + (search || "")} items={items} tab={tab} user={user} blocked={creating || !!action} focusedVibeId={focusedVibeId} onAction={onAction} /> : <VibesFeedState loading={feed.isPending} error={failed} restricted={feed.data?.restricted} trending={tab === "trending"} onRetry={feed.refetch} onCreate={onCreate} />}</div>
      {showEmptyMessage && <aside className="vp-feed-state"><p>{tab === "trending" ? "No trending vibes yet." : "No vibes yet. Be the first."}</p><button type="button" className="vp-cta" onClick={onCreate}>Create a vibe</button></aside>}
      {search && !hasItems && !feed.isPending && !failed && <aside className="vp-feed-state"><p>No vibes match "{search}".</p></aside>}
    </div>
    <nav className="vp-bottom-nav" aria-label="Main navigation"><Link to="/"><Home />Home</Link><a className="vp-active" href="#live-vibes"><Play />Vibes</a><button type="button" onClick={onCreate}><Plus /></button><Link to={account("/dashboard?tab=followers")}><Bell />Activity</Link><Link to={account("/dashboard?tab=profile")}><UserRound />Profile</Link></nav>
  </section>;
}