import React from "react";
import { Link } from "react-router-dom";
import { Search, Home, Users, Compass, TrendingUp, Plus, UserRound, X, Bell } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function VibesDesktopSidebar({ tab, onTab, theme, onTheme, search, onSearch, user, onCreate, onNotifications, unreadCount = 0 }) {
  const account = (path) => user ? path : `/login?returnTo=${encodeURIComponent(path)}`;
  const chips = [["all", "All"], ["lifestyle", "Lifestyle"], ["business", "Business"], ["beauty", "Beauty"]];
  return <aside className="vp-sidebar">
    <Link to="/vibes" className="vp-sidebar-logo">Baddie<span className="vp-sidebar-logo-accent">Vibes</span></Link>
    <label className="vp-sidebar-search">
      <Search className="vp-sidebar-search-icon" />
      <input type="search" value={search} onChange={(e) => onSearch(e.target.value)} maxLength={60} placeholder="Search creators, captions or #hashtags" aria-label="Search creators, captions or #hashtags" />
      {search && <button type="button" onClick={() => onSearch("")} aria-label="Clear search" className="vp-sidebar-search-clear"><X className="h-4 w-4" /></button>}
    </label>
    <nav className="vp-sidebar-menu" aria-label="BaddieVibes navigation">
      <button type="button" className={tab === "for_you" ? "vp-sidebar-item vp-sidebar-item-active" : "vp-sidebar-item"} onClick={() => onTab("for_you")}><Home /><span>For You</span></button>
      <button type="button" className="vp-sidebar-item" onClick={() => onTab("for_you")}><Users /><span>Following</span></button>
      <Link to="/vibes/welcome" className="vp-sidebar-item"><Compass /><span>Explore</span></Link>
      <button type="button" className={tab === "trending" ? "vp-sidebar-item vp-sidebar-item-active" : "vp-sidebar-item"} onClick={() => onTab("trending")}><TrendingUp /><span>Trending</span></button>
      {/* Activity was only reachable from the mobile bar, so on desktop a new
          follower had nowhere to show up at all. */}
      <button type="button" className="vp-sidebar-item" onClick={() => user ? onNotifications?.() : base44.auth.redirectToLogin(window.location.href)}><Bell /><span>Activity</span>{unreadCount > 0 && <span className="vp-sidebar-badge" aria-label={`${unreadCount} new`}>{unreadCount > 9 ? "9+" : unreadCount}</span>}</button>
      <a href="https://baddieclubs.com" target="_blank" rel="noreferrer" className="vp-sidebar-item"><span className="vp-sidebar-club-icon">B</span><span>Clubs</span></a>
      <button type="button" className="vp-sidebar-item" onClick={onCreate}><Plus /><span>Upload</span></button>
      <Link to={account("/dashboard?tab=profile")} className="vp-sidebar-item"><UserRound /><span>Profile</span></Link>
    </nav>
    <div className="vp-sidebar-chips" role="group" aria-label="Filter by category">
      {chips.map(([key, label]) => <button key={key} type="button" onClick={() => onTheme(key)} aria-pressed={theme === key} className={theme === key ? "vp-sidebar-chip vp-sidebar-chip-on" : "vp-sidebar-chip"}>{label}</button>)}
    </div>
    <Link to={account("/pricing")} className="vp-sidebar-cta">{user ? "Go Premium" : "Log In / Sign Up"}</Link>
  </aside>;
}