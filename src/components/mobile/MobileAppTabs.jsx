import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Home, Play, MessageCircle, LayoutDashboard } from "lucide-react";

const tabs = [["/", "Home", Home], ["/vibes", "Vibes", Play], ["/messages", "Messages", MessageCircle], ["/dashboard", "Dashboard", LayoutDashboard]];
export default function MobileAppTabs({ unreadMessages = 0 }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const active = (to) => to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);
  const destination = (to) => !user && ["/messages", "/dashboard"].includes(to) ? `/login?returnTo=${encodeURIComponent(to)}` : to;
  return <nav className="mobile-app-tabs vm-bottom" aria-label="Main navigation">
    {tabs.map(([to, label, Icon]) => <Link key={to} to={destination(to)} aria-current={active(to) ? "page" : undefined} className={active(to) ? "mobile-app-tab mobile-app-tab-active" : "mobile-app-tab"}>
      <span className="relative"><Icon size={21} aria-hidden="true" />{to === "/messages" && unreadMessages > 0 && <span className="mobile-app-badge">{unreadMessages > 9 ? "9+" : unreadMessages}</span>}</span>
      <span>{label}</span>
    </Link>)}
  </nav>;
}