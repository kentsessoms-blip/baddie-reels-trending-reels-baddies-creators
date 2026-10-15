import React from "react";
import { Link } from "react-router-dom";
import { Home, Play, Plus, Bell, UserRound } from "lucide-react";
import VibesSnapFeed from "@/components/vibes/feed/VibesSnapFeed";
import VibesFeedState from "@/components/vibes/feed/VibesFeedState";

export default function VibesPremiereFeed({ feed, failed, tab, onTab, theme, onTheme, user, creating, action, focusedVibeId, onCreate, onAction }) {
  const account = (path) => user ? path : `/login?returnTo=${encodeURIComponent(path)}`;
  const loaded = !feed.isPending && !failed && feed.items.length;
  return <section id="live-vibes" className="vp-section vp-live">
    <div className="vp-feed-filters">
      <div className="vp-tabs" role="tablist" aria-label="BaddieVibes feeds">
        <button type="button" className={tab === "newest" ? "vp-tab vp-tab-on" : "vp-tab"} onClick={() => onTab("newest")}>Newest</button><span>|</span>
        <button type="button" className={tab === "trending" ? "vp-tab vp-tab-on" : "vp-tab"} onClick={() => onTab("trending")}>Trending</button>
      </div>
      <div className="vp-themes" role="group" aria-label="Filter by theme">
        {["all", "lifestyle", "business", "beauty"].map((item) => <button key={item} type="button" onClick={() => onTheme(item)} className={theme === item ? "vp-theme vp-theme-on" : "vp-theme"}>{item}</button>)}
      </div>
    </div>
    <div className="vp-feed-wrap">
      <div className="vp-feed-card">{loaded ? <VibesSnapFeed key={tab} items={feed.items} tab={tab} user={user} blocked={creating || !!action} focusedVibeId={focusedVibeId} onAction={onAction} /> : <VibesFeedState loading={feed.isPending} error={failed} restricted={feed.data?.restricted} trending={tab === "trending"} onRetry={feed.refetch} onCreate={onCreate} />}</div>
      <aside className="vp-feed-state"><p>{failed ? "Couldn't load BaddieVibes." : tab === "trending" ? "No trending vibes yet." : "No vibes yet. Be the first."}</p><button type="button" className="vp-cta" onClick={failed ? feed.refetch : onCreate}>{failed ? "Try again" : "Create a vibe"}</button></aside>
    </div>
    <nav className="vp-bottom-nav" aria-label="Main navigation"><Link to="/"><Home />Home</Link><a className="vp-active" href="#live-vibes"><Play />Vibes</a><button type="button" onClick={onCreate}><Plus /></button><Link to={account("/dashboard?tab=followers")}><Bell />Activity</Link><Link to={account("/dashboard?tab=profile")}><UserRound />Profile</Link></nav>
  </section>;
}