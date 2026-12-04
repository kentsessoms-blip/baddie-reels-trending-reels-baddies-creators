import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, LogIn, Search, Sparkles } from "lucide-react";
import useVibeNotifications from "@/components/notifications/useVibeNotifications";
import VibesNotificationsSheet from "@/components/vibes/feed/VibesNotificationsSheet";

function viewerInitial(user) {
  const source = String(user?.full_name || user?.email || "").trim();
  return source ? source[0].toUpperCase() : "B";
}

// Home top bar: the BaddieReels mark, search, real notifications and the
// member's own account. A signed-out visitor gets a log-in action instead of an
// avatar, and no bell, because there is nothing of theirs to alert on.
export default function ReelsTvHomeTopBar({ user, onSearch }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const notices = useVibeNotifications(user);
  const unread = Math.max(0, Number(notices.unread || 0));

  return (
    <header className="rtvh-top">
      <Link to="/" className="rtvh-brand" aria-label="BaddieReels home">
        <span className="rtvh-brand-mark" aria-hidden="true"><Sparkles size={15} /></span>
        <span className="rtvh-brand-word">Baddie<em>Reels</em></span>
      </Link>

      <div className="rtvh-top-actions">
        <button type="button" className="rtvh-icon" onClick={onSearch} aria-label="Search reels">
          <Search size={19} aria-hidden="true" />
        </button>

        {user && (
          <button
            type="button"
            className="rtvh-icon"
            onClick={() => setOpen(true)}
            aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
            aria-haspopup="dialog"
            aria-expanded={open}
          >
            <Bell size={19} aria-hidden="true" />
            {unread > 0 && <span className="rtvh-badge" aria-hidden="true">{unread > 9 ? "9+" : unread}</span>}
          </button>
        )}

        {user ? (
          <Link to="/dashboard" className="rtvh-avatar" aria-label="Your profile">
            {viewerInitial(user)}
          </Link>
        ) : (
          <Link to="/login" className="rtvh-login">
            <LogIn size={14} aria-hidden="true" /> Log in
          </Link>
        )}
      </div>

      {user && (
        <VibesNotificationsSheet
          open={open}
          onClose={() => setOpen(false)}
          user={user}
          onOpenConversation={(id) => { setOpen(false); navigate(`/messages?thread=${encodeURIComponent(id)}`); }}
          onOpenProfile={(username) => { setOpen(false); navigate(`/reels-tv/creator/${encodeURIComponent(username)}`); }}
        />
      )}
    </header>
  );
}