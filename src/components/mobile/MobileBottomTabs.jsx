import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, LayoutDashboard, Nfc, CircleHelp } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import useMobileLayout from "@/hooks/useMobileLayout";
import MobileNotificationCenter from "@/components/notifications/MobileNotificationCenter";
import { tabTarget } from "@/lib/tabStacks";

const TABS = [["/", "Home", Home], ["/dashboard", "Dashboard", LayoutDashboard], ["/my-tap", "My Tap", Nfc], ["/help", "Help", CircleHelp]];
export default function MobileBottomTabs() {
  const phone = useMobileLayout(767);
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (!phone) return null;
  return <nav className={user ? "mobile-app-tabs mobile-app-tabs-with-alerts" : "mobile-app-tabs"} aria-label="Main navigation">
    {TABS.map(([to, label, Icon]) => {
      const active = to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);
      const signedOut = !user && ["/dashboard", "/my-tap"].includes(to);
      // Reopen the tab where it was left; tapping the active tab resets it.
      const target = signedOut ? `/login?returnTo=${encodeURIComponent(to)}` : tabTarget(to, pathname);
      return <Link key={to} to={target} aria-current={active ? "page" : undefined} className={active ? "mobile-app-tab mobile-app-tab-active" : "mobile-app-tab"}>
        <Icon size={21} aria-hidden="true" /><span>{label}</span>
      </Link>;
    })}
    {user && <MobileNotificationCenter user={user} />}
  </nav>;
}