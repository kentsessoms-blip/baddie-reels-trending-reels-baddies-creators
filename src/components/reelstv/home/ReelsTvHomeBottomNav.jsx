import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Film, Home, MessageCircle, Plus, User } from "lucide-react";
import { vibesCreateHref } from "@/lib/vibesCreateIntent";

// The home page's five tabs. Create stays visible for everyone and simply asks
// a signed-out visitor to join first.
export default function ReelsTvHomeBottomNav({ user }) {
  const { pathname } = useLocation();

  const tabs = [
    { key: "home", label: "Home", icon: Home, to: "/" },
    { key: "reels", label: "Reels", icon: Film, to: "/reels" },
    { key: "create", label: "Create", icon: Plus, to: vibesCreateHref(!!user), create: true },
    { key: "messages", label: "Messages", icon: MessageCircle, to: user ? "/messages" : "/login" },
    { key: "profile", label: "Profile", icon: User, to: user ? "/dashboard" : "/login" },
  ];

  return (
    <nav className="rtvh-bottom" aria-label="BaddieReels navigation">
      {tabs.map(({ key, label, icon: Icon, to, create }) => {
        const active = key === "home" ? ["/", "/home", "/reels-tv"].includes(pathname.toLowerCase()) : pathname === to;
        return (
          <Link
            key={key}
            to={to}
            aria-current={active ? "page" : undefined}
            className={`rtvh-tab${create ? " rtvh-tab-create" : ""}${active ? " rtvh-tab-on" : ""}`}
          >
            <span className="rtvh-tab-icon" aria-hidden="true"><Icon size={create ? 15 : 20} /></span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
