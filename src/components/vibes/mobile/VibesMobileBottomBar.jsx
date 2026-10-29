import React from "react";
import { Link } from "react-router-dom";
import { Bell, Home, MessageCircle, Play, Plus, UserRound } from "lucide-react";
import { base44 } from "@/api/base44Client";

// Slim, safe-area-aware mobile bar with the approved destinations — Home first —
// and a standard-sized create action (no oversized glowing circle).
function Icon({ count = 0, children }) {
  return <span className="vm-nav-icon">
    {children}
    {count > 0 && <span className="vm-badge" aria-hidden="true">{count > 9 ? "9+" : count}</span>}
  </span>;
}

export default function VibesMobileBottomBar({ user, onCreate, onNotifications, unreadActivity = 0, unreadMessages = 0 }) {
  const account = (path) => user ? path : `/login?returnTo=${encodeURIComponent(path)}`;
  return <nav className="vm-bottom" aria-label="Main navigation">
    <Link to="/" className="vm-nav"><Icon><Home aria-hidden="true" /></Icon><span>Home</span></Link>
    <a href="#live-vibes" className="vm-nav vm-nav-on" aria-current="page"><Icon><Play aria-hidden="true" /></Icon><span>Vibes</span></a>
    <button type="button" className="vm-create" onClick={() => onCreate?.()} aria-label="Create a BaddieVibe"><Plus aria-hidden="true" /></button>
    <button
      type="button"
      className="vm-nav"
      onClick={() => (user ? onNotifications?.() : base44.auth.redirectToLogin(window.location.href))}
      aria-label={unreadActivity > 0 ? `Activity — ${unreadActivity} new` : "Activity"}
    >
      <Icon count={unreadActivity}><Bell aria-hidden="true" /></Icon><span>Activity</span>
    </button>
    <Link to={account("/messages")} className="vm-nav" aria-label={unreadMessages > 0 ? `Messages — ${unreadMessages} unread` : "Messages"}>
      <Icon count={unreadMessages}><MessageCircle aria-hidden="true" /></Icon><span>Messages</span>
    </Link>
    <Link to={account("/dashboard?tab=profile")} className="vm-nav"><Icon><UserRound aria-hidden="true" /></Icon><span>Profile</span></Link>
  </nav>;
}