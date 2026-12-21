import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, Clapperboard, LogIn, Search } from "lucide-react";
import useVibeNotifications from "@/components/notifications/useVibeNotifications";
import VibesNotificationsSheet from "@/components/vibes/feed/VibesNotificationsSheet";
import { BaddieMenuTrigger } from "@/components/reelstv/shell/BaddieMenuContext";
import ReelsTvHomeSearch from "./ReelsTvHomeSearch";

function viewerInitial(user) {
  const source = String(user?.full_name || user?.email || "").trim();
  return source ? source[0].toUpperCase() : "B";
}

// One compact bar for every width: the mark, one search field, the account and
// a menu. Signed-out visitors get Log in and Join; a member gets their bell and
// avatar. The menu opens the BaddieReels app shell: Home, Reels, Pinned, More,
// a New button and the fixed search and settings controls.
export default function ReelsTvHomeTopBar({ user, query, onQuery, searchOpen, onSearchOpen, inputRef }) {
  const navigate = useNavigate();
  const [notices, setNotices] = useState(false);
  const bell = useVibeNotifications(user);
  const unread = Math.max(0, Number(bell.unread || 0));

  return (
    <>
      <header className="rtvh-top">
        <div className="rtvh-top-row">
          <Link to="/" className="rtvh-brand" aria-label="BaddieReels home">
            <span className="rtvh-brand-mark" aria-hidden="true"><Clapperboard size={18} /></span>
            <span className="rtvh-brand-word">Baddie<em>Reels</em><small>.tv</small></span>
          </Link>

          <nav className="rtvh-desktop-nav" aria-label="Explore BaddieReels">
            <Link to="/reels">Watch</Link>
            <Link to="/reels-tv/places">Worldwide</Link>
            <Link to="/reels-tv/plans">Memberships</Link>
          </nav>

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
              <Link to="/register" className="rtvh-join">Join free</Link>
            )}

            <BaddieMenuTrigger className="rtvh-icon" />
          </div>
        </div>
      </header>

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
            navigate(`/profile/${encodeURIComponent(username)}`);
          }}
        />
      )}
    </>
  );
}
