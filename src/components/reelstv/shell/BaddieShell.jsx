import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import {
  CircleHelp,
  Crown,
  Home,
  Link2,
  LogIn,
  LogOut,
  Menu,
  MessagesSquare,
  Nfc,
  Pin,
  Play,
  Plus,
  Search,
  Settings,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { Image } from "@/components/ui/image";
import { useAuth } from "@/lib/AuthContext";
import { vibesCreateHref } from "@/lib/vibesCreateIntent";
import usePinnedReels from "./usePinnedReels";
import "./baddie-shell.css";

// The BaddieLink-style app shell for BaddieReels: four tiles (Home, Reels,
// Pinned, More), one blue-to-pink New button, and a search field plus settings
// that stay put while the panel scrolls. Every destination is an existing route
// and everything shown is real: Home always opens the discovery page, and Pinned
// lists only the reels this member actually saved.
export default function BaddieShell({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const searchRef = useRef(null);
  const [panel, setPanel] = useState("more");
  const [newOpen, setNewOpen] = useState(false);
  const [query, setQuery] = useState("");
  const pinned = usePinnedReels(user, open);

  useEffect(() => {
    if (!open) return;
    setPanel("more");
    setNewOpen(false);
    setQuery("");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const term = query.trim();
  const settingsTo = user ? "/dashboard" : "/login";

  const submitSearch = (event) => {
    event.preventDefault();
    if (!term) {
      searchRef.current?.focus();
      return;
    }
    onClose();
    navigate(`/?q=${encodeURIComponent(term)}`);
  };

  // The assistant is one chat surface: the shell only asks the launcher to open
  // it, so the member lands in the same conversation the launcher shows.
  const openAssistant = () => {
    onClose();
    window.dispatchEvent(new CustomEvent("open-joslyn", { detail: {} }));
  };

  return createPortal(
    <div className="bshell-root" role="dialog" aria-modal="true" aria-label="BaddieReels menu">
      <button type="button" className="bshell-backdrop" onClick={onClose} aria-label="Close menu" />

      <aside className="bshell">
        <header className="bshell-head">
          <span className="bshell-brand">
            <span className="bshell-brand-mark"><Crown size={15} aria-hidden="true" /></span>
            BaddieReels<em>.tv</em>
          </span>
          <span className="bshell-head-actions">
            <Link to={settingsTo} className="bshell-iconbtn" onClick={onClose} aria-label="Settings">
              <Settings size={17} aria-hidden="true" />
            </Link>
            <button type="button" className="bshell-iconbtn" onClick={onClose} aria-label="Close menu">
              <X size={17} aria-hidden="true" />
            </button>
          </span>
        </header>

        <form className="bshell-search" role="search" onSubmit={submitSearch}>
          <Search size={15} aria-hidden="true" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search reels and creators"
            aria-label="Search reels and creators"
          />
          {query ? (
            <button type="button" className="bshell-search-clear" onClick={() => setQuery("")} aria-label="Clear search">
              <X size={12} aria-hidden="true" />
            </button>
          ) : null}
        </form>

        <nav className="bshell-tiles" aria-label="BaddieReels sections">
          <Link to="/" className="bshell-tile" onClick={onClose}>
            <Home size={18} aria-hidden="true" />
            Home
          </Link>
          <Link to="/reels" className="bshell-tile" onClick={onClose}>
            <Play size={18} aria-hidden="true" />
            Reels
          </Link>
          <button
            type="button"
            className={panel === "pinned" ? "bshell-tile is-on" : "bshell-tile"}
            onClick={() => { setPanel("pinned"); setNewOpen(false); }}
            aria-pressed={panel === "pinned"}
          >
            <Pin size={18} aria-hidden="true" />
            Pinned
          </button>
          <button
            type="button"
            className={panel === "more" ? "bshell-tile is-on" : "bshell-tile"}
            onClick={() => { setPanel("more"); setNewOpen(false); }}
            aria-pressed={panel === "more"}
          >
            <Menu size={18} aria-hidden="true" />
            More
          </button>
        </nav>

        <button
          type="button"
          className="bshell-new"
          onClick={() => setNewOpen((value) => !value)}
          aria-expanded={newOpen}
          aria-controls="bshell-new-panel"
        >
          <Plus size={17} aria-hidden="true" />
          New
        </button>

        {newOpen && (
          <div className="bshell-new-panel" id="bshell-new-panel">
            <Link to={vibesCreateHref(!!user)} className="bshell-new-choice" onClick={onClose}>
              <span className="bshell-row-mark"><Play size={14} aria-hidden="true" /></span>
              <span className="bshell-row-copy">
                <strong>Create a reel</strong>
                <small>Upload, record or link a BaddieVibe</small>
              </span>
            </Link>
            <Link to={user ? "/dashboard" : "/login"} className="bshell-new-choice" onClick={onClose}>
              <span className="bshell-row-mark"><User size={14} aria-hidden="true" /></span>
              <span className="bshell-row-copy">
                <strong>Update your profile</strong>
                <small>Photo, bio and links</small>
              </span>
            </Link>
          </div>
        )}

        <div className="bshell-scroll">
          {panel === "more" && (
            <>
              <p className="bshell-label">Explore</p>
              <Link to="/baddielink" className="bshell-row" onClick={onClose}>
                <span className="bshell-row-mark"><Link2 size={15} aria-hidden="true" /></span>
                <span className="bshell-row-copy">
                  <strong>BaddieLink</strong>
                  <small>Your link-in-bio page</small>
                </span>
              </Link>
              <Link to="/tap" className="bshell-row" onClick={onClose}>
                <span className="bshell-row-mark"><Nfc size={15} aria-hidden="true" /></span>
                <span className="bshell-row-copy">
                  <strong>BaddieTap</strong>
                  <small>Tap cards and NFC</small>
                </span>
              </Link>
              <Link to="/messages" className="bshell-row" onClick={onClose}>
                <span className="bshell-row-mark"><MessagesSquare size={15} aria-hidden="true" /></span>
                <span className="bshell-row-copy">
                  <strong>Messages</strong>
                  <small>Your conversations</small>
                </span>
              </Link>

              <p className="bshell-label">Account</p>
              <Link to={settingsTo} className="bshell-row" onClick={onClose}>
                <span className="bshell-row-mark"><Settings size={15} aria-hidden="true" /></span>
                <span className="bshell-row-copy">
                  <strong>Settings</strong>
                  <small>{user ? "Profile, privacy and billing" : "Sign in to manage your account"}</small>
                </span>
              </Link>
              <Link to="/help" className="bshell-row" onClick={onClose}>
                <span className="bshell-row-mark"><CircleHelp size={15} aria-hidden="true" /></span>
                <span className="bshell-row-copy">
                  <strong>Help</strong>
                  <small>Guides and support</small>
                </span>
              </Link>
              <button type="button" className="bshell-row" onClick={openAssistant}>
                <span className="bshell-row-mark"><Sparkles size={15} aria-hidden="true" /></span>
                <span className="bshell-row-copy">
                  <strong>Ask Jasmine</strong>
                  <small>Your Baddie AI assistant</small>
                </span>
              </button>
            </>
          )}

          {panel === "pinned" && (
            <>
              <p className="bshell-label">Pinned reels</p>

              {!user && (
                <div className="bshell-empty">
                  <p>Sign in to keep the reels you save.</p>
                  <Link to="/login" className="bshell-empty-cta" onClick={onClose}>
                    <LogIn size={14} aria-hidden="true" /> Log in
                  </Link>
                </div>
              )}

              {user && pinned.loading && <p className="bshell-note">Loading your saved reels…</p>}
              {user && !pinned.loading && pinned.error && (
                <p className="bshell-note is-error">Your saved reels couldn't load just now.</p>
              )}

              {user && !pinned.loading && !pinned.error && pinned.items.length === 0 && (
                <div className="bshell-empty">
                  <p>Nothing pinned yet. Tap Save on any reel and it shows up here.</p>
                  <Link to="/reels" className="bshell-empty-cta" onClick={onClose}>
                    <Play size={14} aria-hidden="true" /> Browse reels
                  </Link>
                </div>
              )}

              {user && pinned.items.map((item) => (
                <Link key={item.vibe_id} to={`/vibe/${item.vibe_id}`} className="bshell-pin-item" onClick={onClose}>
                  <span className="bshell-pin-thumb">
                    {item.thumbnail ? (
                      <Image src={item.thumbnail} alt="" fittingType="fill" className="bshell-pin-img" />
                    ) : (
                      <Play size={15} aria-hidden="true" />
                    )}
                  </span>
                  <span className="bshell-row-copy">
                    <strong>{item.title || "Saved reel"}</strong>
                    <small>
                      {item.creator_username ? `@${item.creator_username}` : "BaddieReels"}
                      {item.available ? "" : " · not public"}
                    </small>
                  </span>
                </Link>
              ))}

              {user && pinned.total > pinned.items.length && (
                <p className="bshell-note">
                  {pinned.total} saved in total. Open a reel's Save menu to manage collections.
                </p>
              )}
            </>
          )}
        </div>

        <footer className="bshell-foot">
          {user ? (
            <button type="button" className="bshell-foot-link" onClick={() => logout()}>
              <LogOut size={15} aria-hidden="true" /> Sign out
            </button>
          ) : (
            <Link to="/register" className="bshell-foot-link is-cta" onClick={onClose}>
              <LogIn size={15} aria-hidden="true" /> Join BaddieReels
            </Link>
          )}
        </footer>
      </aside>
    </div>,
    document.body
  );
}