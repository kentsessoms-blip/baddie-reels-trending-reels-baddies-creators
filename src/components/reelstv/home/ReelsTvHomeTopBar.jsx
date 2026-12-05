import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { Bell, LogIn, Menu, Search, Sparkles, X } from "lucide-react";
import useVibeNotifications from "@/components/notifications/useVibeNotifications";
import VibesNotificationsSheet from "@/components/vibes/feed/VibesNotificationsSheet";
import ReelsTvHomeSearch from "./ReelsTvHomeSearch";

const MENU_LINKS = [
  { label: "Watch Reels", to: "/reels" },
  { label: "Baddies Worldwide", to: "/reels-tv/places" },
  { label: "Memberships", to: "/reels-tv/plans" },
  { label: "Messages", to: "/messages", auth: true },
  { label: "Community Guidelines", to: "/community-guidelines" },
  { label: "Help", to: "/help" },
];

function viewerInitial(user) {
  const source = String(user?.full_name || user?.email || "").trim();
  return source ? source[0].toUpperCase() : "B";
}

// One compact bar for every width: the mark, one search field, the account and
// a menu. Signed-out visitors get Log in and Join; a member gets their bell and
// avatar. Nothing here is decorative — every control goes somewhere real.
export default function ReelsTvHomeTopBar({ user, query, onQuery, searchOpen, onSearchOpen, inputRef }) {
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const [notices, setNotices] = useState(false);
  const bell = useVibeNotifications(user);
  const unread = Math.max(0, Number(bell.unread || 0));

  useEffect(() => {
    if (!menu) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setMenu(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menu]);

  const menuLinks = MENU_LINKS.map((item) => ({
    ...item,
    to: item.auth && !user ? "/login" : item.to,
  }));

  return (
    <>
      <header className="rtvh-top">
        <div className="rtvh-top-row">
          <Link to="/" className="rtvh-brand" aria-label="BaddieReels home">
            <span className="rtvh-brand-mark" aria-hidden="true"><Sparkles size={15} /></span>
            <span className="rtvh-brand-word">Baddie<em>Reels</em></span>
          </Link>

          <div className={`rtvh-search-slot${searchOpen ? " is-open" : ""}`}>
            <ReelsTvHomeSearch value={query} onChange={onQuery} inputRef={inputRef} />
          </div>

          <div className="rtvh-top-actions">
            <button
              type="button"
              className="rtvh-icon rtvh-search-toggle"
              onClick={() => onSearchOpen(!searchOpen)}
              aria-label={searchOpen ? "Hide search" : "Search reels"}
              aria-expanded={searchOpen}
            >
              <Search size={19} aria-hidden="true" />
            </button>

            {user ? (
              <button
                type="button"
                className="rtvh-icon"
                onClick={() => setNotices(true)}
                aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
                aria-haspopup="dialog"
                aria-expanded={notices}
              >
                <Bell size={19} aria-hidden="true" />
                {unread > 0 && <span className="rtvh-badge" aria-hidden="true">{unread > 9 ? "9+" : unread}</span>}
              </button>
            ) : (
              <Link to="/login" className="rtvh-login">
                <LogIn size={14} aria-hidden="true" /> Log in
              </Link>
            )}

            {user ? (
              <Link to="/dashboard" className="rtvh-avatar" aria-label="Your profile">
                {viewerInitial(user)}
              </Link>
            ) : (
              <Link to="/register" className="rtvh-join">Join</Link>
            )}

            <button
              type="button"
              className="rtvh-icon"
              onClick={() => setMenu(true)}
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={menu}
            >
              <Menu size={19} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {menu &&
        createPortal(
          <div className="rtvh-menu-backdrop" onClick={() => setMenu(false)} role="presentation">
            <nav
              className="rtvh-menu"
              aria-label="BaddieReels menu"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="rtvh-menu-head">
                <span className="rtvh-menu-title">BaddieReels.tv</span>
                <button type="button" className="rtvh-icon" onClick={() => setMenu(false)} aria-label="Close menu">
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              {menuLinks.map((item) => (
                <Link key={item.label} to={item.to} className="rtvh-menu-link" onClick={() => setMenu(false)}>
                  {item.label}
                </Link>
              ))}
              <a href="#about" className="rtvh-menu-link" onClick={() => setMenu(false)}>
                About BaddieReels
              </a>
              {!user && (
                <Link to="/register" className="rtvh-menu-cta" onClick={() => setMenu(false)}>
                  Create your free profile
                </Link>
              )}
            </nav>
          </div>,
          document.body,
        )}

      {user && (
        <VibesNotificationsSheet
          open={notices}
          onClose={() => setNotices(false)}
          user={user}
          onOpenConversation={(id) => {
            setNotices(false);
            navigate(`/messages?thread=${encodeURIComponent(id)}`);
          }}
          onOpenProfile={(username) => {
            setNotices(false);
            navigate(`/reels-tv/creator/${encodeURIComponent(username)}`);
          }}
        />
      )}
    </>
  );
}