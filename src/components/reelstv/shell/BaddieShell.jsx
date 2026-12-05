import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  CircleHelp,
  Crown,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessagesSquare,
  MessageSquarePlus,
  Pin,
  PinOff,
  Search,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import useShellThreads from "./useShellThreads";
import "./baddie-shell.css";

function stamp(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const today = new Date();
  const sameDay = date.toDateString() === today.toDateString();
  return sameDay
    ? date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
    : date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

// The BaddieReels app shell: one drawer with the assistant pinned at the top,
// a new chat, the member's own thread history with pins and search, and the
// account destinations. Everything in it is real: threads come from the
// member's own conversations and the assistant opens the same Jasmine chat the
// launcher does.
export default function BaddieShell({ open, onClose }) {
  const { user, logout } = useAuth();
  const { pinned, history, loading, error, togglePin } = useShellThreads(user, open);
  const [query, setQuery] = useState("");
  const searchRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const focus = window.setTimeout(() => searchRef.current?.focus(), 60);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(focus);
    };
  }, [open, onClose]);

  const term = query.trim().toLowerCase();
  const matches = (thread) => !term || String(thread.title || "").toLowerCase().includes(term);
  const shownPinned = useMemo(() => pinned.filter(matches), [pinned, term]);
  const shownHistory = useMemo(() => history.filter(matches), [history, term]);

  if (!open) return null;

  // The assistant is one chat surface: the shell only asks the launcher to open
  // it, either fresh or on a thread the member picked.
  const openChat = (detail) => {
    onClose();
    window.dispatchEvent(new CustomEvent("open-josyln", { detail }));
  };

  const row = (thread, isPinned) => (
    <li key={thread.id} className="bshell-thread">
      <button type="button" className="bshell-thread-open" onClick={() => openChat({ conversationId: thread.id })}>
        <span className="bshell-thread-title">{thread.title || "Conversation"}</span>
        <span className="bshell-thread-meta">
          {thread.message_count ? `${thread.message_count} ${thread.message_count === 1 ? "message" : "messages"}` : "Chat"}
          {stamp(thread.last_message_at) ? ` · ${stamp(thread.last_message_at)}` : ""}
        </span>
      </button>
      <button
        type="button"
        className={isPinned ? "bshell-pin is-on" : "bshell-pin"}
        onClick={() => togglePin(thread.id)}
        aria-label={isPinned ? `Unpin ${thread.title || "chat"}` : `Pin ${thread.title || "chat"}`}
        aria-pressed={isPinned}
      >
        {isPinned ? <PinOff size={14} aria-hidden="true" /> : <Pin size={14} aria-hidden="true" />}
      </button>
    </li>
  );

  return createPortal(
    <div className="bshell-root" role="dialog" aria-modal="true" aria-label="BaddieReels menu">
      <button type="button" className="bshell-backdrop" onClick={onClose} aria-label="Close menu" />

      <aside className="bshell">
        <header className="bshell-head">
          <span className="bshell-brand">
            <span className="bshell-brand-mark"><Crown size={15} aria-hidden="true" /></span>
            BaddieReels<em>.tv</em>
          </span>
          <button type="button" className="bshell-close" onClick={onClose} aria-label="Close menu">
            <X size={16} aria-hidden="true" />
          </button>
        </header>

        <button type="button" className="bshell-assistant" onClick={() => openChat({})}>
          <span className="bshell-assistant-mark"><Sparkles size={16} aria-hidden="true" /></span>
          <span className="bshell-assistant-copy">
            <strong>Ask Jasmine</strong>
            <small>{user ? "Your Baddie AI, on your account" : "Baddie AI assistant"}</small>
          </span>
        </button>

        <div className="bshell-quick">
          <button type="button" className="bshell-quick-btn" onClick={() => openChat({ reset: true })}>
            <MessageSquarePlus size={15} aria-hidden="true" /> New chat
          </button>
          <Link to="/messages" className="bshell-quick-btn" onClick={onClose}>
            <MessagesSquare size={15} aria-hidden="true" /> Messages
          </Link>
        </div>

        <div className="bshell-search">
          <Search size={14} aria-hidden="true" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search chats"
            aria-label="Search chats"
          />
          {query && (
            <button type="button" className="bshell-search-clear" onClick={() => setQuery("")} aria-label="Clear search">
              <X size={12} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="bshell-scroll">
          {!user && (
            <p className="bshell-note">
              <Link to="/login" onClick={onClose}>Sign in</Link> to keep your chats, pins and history.
            </p>
          )}
          {user && loading && <p className="bshell-note">Loading your chats…</p>}
          {user && !loading && error && <p className="bshell-note is-error">{error}</p>}
          {user && !loading && !error && shownPinned.length === 0 && shownHistory.length === 0 && (
            <p className="bshell-note">
              {term ? "No chats match that search." : "No chats yet. Ask Jasmine anything to start one."}
            </p>
          )}

          {shownPinned.length > 0 && (
            <section className="bshell-group" aria-label="Pinned chats">
              <p className="bshell-group-label">Pinned</p>
              <ul className="bshell-thread-list">{shownPinned.map((thread) => row(thread, true))}</ul>
            </section>
          )}

          {shownHistory.length > 0 && (
            <section className="bshell-group" aria-label="Chat history">
              <p className="bshell-group-label">History</p>
              <ul className="bshell-thread-list">{shownHistory.map((thread) => row(thread, false))}</ul>
            </section>
          )}
        </div>

        <footer className="bshell-foot">
          <Link to={user ? "/dashboard" : "/login"} className="bshell-foot-link" onClick={onClose}>
            <LayoutDashboard size={15} aria-hidden="true" /> {user ? "Profile & settings" : "Log in"}
          </Link>
          <Link to="/creator/earnings" className="bshell-foot-link" onClick={onClose}>
            <Wallet size={15} aria-hidden="true" /> Earnings
          </Link>
          <Link to="/help" className="bshell-foot-link" onClick={onClose}>
            <CircleHelp size={15} aria-hidden="true" /> Help
          </Link>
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