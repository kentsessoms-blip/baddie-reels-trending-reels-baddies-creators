import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  CircleHelp,
  Film,
  Home,
  Link2,
  LogIn,
  LogOut,
  MessagesSquare,
  Nfc,
  Play,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  User,
  UsersRound,
  X,
} from "lucide-react";
import { Image } from "@/components/ui/image";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { vibesCreateHref } from "@/lib/vibesCreateIntent";
import { useBaddieMenu } from "./BaddieMenuContext";
import usePinnedReels from "./usePinnedReels";
import BaddieBrand from "@/components/brand/BaddieBrand";
import "./baddie-shell.css";

// The one Baddie menu, mounted once for the whole app: Home, Reels, Profile,
// BaddieLink, BaddieTap, Messages, Settings and Help, in that order, on every
// route. Home always opens the BaddieReels discovery page, Profile opens the
// creator's own /profile/:username page, and BaddieVibes opens its welcome
// landing page rather than dropping straight into the feed.
export default function BaddieShell() {
  const { open, closeMenu } = useBaddieMenu();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const searchRef = useRef(null);
  const [newOpen, setNewOpen] = useState(false);
  const [query, setQuery] = useState("");
  const pinned = usePinnedReels(user, open);

  // The signed-in creator's own handle, so Profile opens their real page. The
  // read is their own profile record, which their RLS already allows.
  const myProfile = useQuery({
    queryKey: ["baddie-menu-profile", user?.id || "guest"],
    enabled: !!user?.id,
    staleTime: 300000,
    retry: false,
    queryFn: async () => {
      const page = await base44.entities.BaddieProfile.filter({ created_by_id: user.id }, { limit: 1 });
      return page?.items?.[0]?.username || "";
    },
  });

  useEffect(() => {
    if (!open) return;
    setNewOpen(false);
    setQuery("");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, closeMenu]);

  if (!open) return null;

  const term = query.trim();
  const handle = myProfile.data || "";
  const path = pathname.toLowerCase().replace(/\/+$/, "") || "/";

  const settingsTo = user ? "/dashboard" : "/login";
  const profileTo = !user
    ? "/login?returnTo=%2Fdashboard"
    : handle
      ? `/profile/${encodeURIComponent(handle)}`
      : "/dashboard";
  const messagesTo = user ? "/messages" : "/login?returnTo=%2Fmessages";

  const links = [
    { key: "home", label: "Home", note: "Your current Baddie homepage", to: "/", icon: Home },
    { key: "reels", label: "Watch Reels", note: "Discover creators and videos", to: "/reels", icon: Play },
    { key: "people", label: "Find People", note: "Search and follow approved creators", to: "/people/find", icon: UsersRound },
    {
      key: "profile",
      label: "My public profile",
      note: handle ? `@${handle}` : user ? "Set up your page" : "Sign in to see your page",
      to: profileTo,
      icon: User,
    },
    { key: "baddielink", label: "BaddieLink", note: "Your creator website", to: "/baddielink", icon: Link2 },
    { key: "studio", label: "Creator Studio", note: "Profile, content, analytics and business", to: user ? "/dashboard" : "/login?returnTo=%2Fdashboard", icon: Settings },
    { key: "baddietap", label: "BaddieTap", note: "Tap cards and NFC", to: "/tap", icon: Nfc },
    { key: "messages", label: "Messages", note: "Your conversations", to: messagesTo, icon: MessagesSquare },
    { key: "communities", label: "Communities", note: "HBCU Baddies, BaddieTrucker and more", to: "/links", icon: Film },
    { key: "help", label: "Help", note: "Guides and support", to: "/help", icon: CircleHelp },
    {
      key: "privacy",
      label: "Privacy Center",
      note: "Your data, consent and deletion",
      to: user ? "/privacy-center" : "/login?returnTo=%2Fprivacy-center",
      icon: ShieldCheck,
    },
  ];

  const isCurrent = (key, to) => {
    if (key === "home") return path === "/" || path === "/home";
    if (key === "profile") return path.startsWith("/profile/");
    return to.startsWith("/") && !to.includes("?") && (path === to || path.startsWith(`${to}/`));
  };

  const submitSearch = (event) => {
    event.preventDefault();
    if (!term) {
      searchRef.current?.focus();
      return;
    }
    closeMenu();
    navigate(`/reels-tv?q=${encodeURIComponent(term)}`);
  };

  // The assistant is one chat surface: the menu only asks the launcher to open
  // it, so the member lands in the same conversation the launcher shows.
  const openAssistant = () => {
    closeMenu();
    window.dispatchEvent(new CustomEvent("open-joslyn", { detail: {} }));
  };

  return createPortal(
    <div className="bshell-root" role="dialog" aria-modal="true" aria-label="Baddie menu">
      <button type="button" className="bshell-backdrop" onClick={closeMenu} aria-label="Close menu" />

      <aside className="bshell">
        <header className="bshell-head">
          <BaddieBrand to="/" suffix="Reels.tv" size="sm" onClick={closeMenu} />
          <span className="bshell-head-actions">
            <Link to={settingsTo} className="bshell-iconbtn" onClick={closeMenu} aria-label="Settings">
              <Settings size={17} aria-hidden="true" />
            </Link>
            <button type="button" className="bshell-iconbtn" onClick={closeMenu} aria-label="Close menu">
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

        <div className="bshell-scroll">
          <nav aria-label="Baddie navigation">
            {links.map(({ key, label, note, to, icon: Icon }) => {
              const current = isCurrent(key, to);
              return (
                <Link
                  key={key}
                  to={to}
                  onClick={closeMenu}
                  className={current ? "bshell-row is-on" : "bshell-row"}
                  aria-current={current ? "page" : undefined}
                >
                  <span className="bshell-row-mark"><Icon size={15} aria-hidden="true" /></span>
                  <span className="bshell-row-copy">
                    <strong>{label}</strong>
                    <small>{note}</small>
                  </span>
                </Link>
              );
            })}
          </nav>

          <p className="bshell-label">Discover</p>
          <Link to="/vibes/welcome" className="bshell-row" onClick={closeMenu}>
            <span className="bshell-row-mark"><Film size={15} aria-hidden="true" /></span>
            <span className="bshell-row-copy">
              <strong>BaddieVibes</strong>
              <small>Videos, creators and pictures</small>
            </span>
          </Link>
          <button type="button" className="bshell-row" onClick={openAssistant}>
            <span className="bshell-row-mark"><Sparkles size={15} aria-hidden="true" /></span>
            <span className="bshell-row-copy">
              <strong>Ask Jasmine</strong>
              <small>AI writing and personal assistant features</small>
            </span>
          </button>

          <p className="bshell-label">Create</p>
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
              <Link to={vibesCreateHref(!!user)} className="bshell-new-choice" onClick={closeMenu}>
                <span className="bshell-row-mark"><Play size={14} aria-hidden="true" /></span>
                <span className="bshell-row-copy">
                  <strong>Create a reel</strong>
                  <small>Upload, record or link a BaddieVibe</small>
                </span>
              </Link>
              <Link to={user ? "/dashboard" : "/login"} className="bshell-new-choice" onClick={closeMenu}>
                <span className="bshell-row-mark"><User size={14} aria-hidden="true" /></span>
                <span className="bshell-row-copy">
                  <strong>Update your profile</strong>
                  <small>Photo, bio and links</small>
                </span>
              </Link>
            </div>
          )}

          <p className="bshell-label">Pinned reels</p>

          {!user && (
            <div className="bshell-empty">
              <p>Sign in to keep the reels you save.</p>
              <Link to="/login" className="bshell-empty-cta" onClick={closeMenu}>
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
              <Link to="/reels" className="bshell-empty-cta" onClick={closeMenu}>
                <Play size={14} aria-hidden="true" /> Browse reels
              </Link>
            </div>
          )}

          {user && pinned.items.map((item) => (
            <Link key={item.vibe_id} to={`/vibe/${item.vibe_id}`} className="bshell-pin-item" onClick={closeMenu}>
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
        </div>

        <footer className="bshell-foot">
          {user ? (
            <button type="button" className="bshell-foot-link" onClick={() => logout()}>
              <LogOut size={15} aria-hidden="true" /> Sign out
            </button>
          ) : (
            <Link to="/register" className="bshell-foot-link is-cta" onClick={closeMenu}>
              <LogIn size={15} aria-hidden="true" /> Create your Baddie account
            </Link>
          )}
        </footer>
      </aside>
    </div>,
    document.body
  );
}