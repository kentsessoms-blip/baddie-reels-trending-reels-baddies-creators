import React, { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { LogIn, LogOut, Play, Plus, Search, Settings, Sparkles, User, X } from "lucide-react";
import { Image } from "@/components/ui/image";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { vibesCreateHref } from "@/lib/vibesCreateIntent";
import { useBaddieMenu } from "./BaddieMenuContext";
import usePinnedReels from "./usePinnedReels";
import BaddieBrand from "@/components/brand/BaddieBrand";
import BaddieMenuGroups from "@/components/reelstv/shell/BaddieMenuGroups";
import { hidesFeedChrome } from "@/components/vibes/feed/FeedPageChrome";
import "./baddie-shell.css";

// One Baddie.id navigation drawer, shared by every page header.
export default function BaddieShell() {
  const { open, closeMenu, returnFocus } = useBaddieMenu();
  const closeButton = useRef(null);
  const handoffToAssistant = useRef(false);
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
    enabled: open && !!user?.id,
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

  const term = query.trim();
  const handle = myProfile.data || "";
  const settingsTo = user ? "/dashboard" : "/login?returnTo=%2Fdashboard";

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
    if (hidesFeedChrome(pathname)) {
      closeMenu();
      navigate('/jasmine');
    } else {
      handoffToAssistant.current = true;
      closeMenu();
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) closeMenu(); }}>
      <Dialog.Portal>
        <div className="bshell-root">
          <Dialog.Overlay className="bshell-backdrop" />
          <Dialog.Content
            className="bshell" aria-modal="true" aria-describedby={undefined}
            onOpenAutoFocus={(event) => { event.preventDefault(); closeButton.current?.focus(); }}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              if (handoffToAssistant.current) {
                handoffToAssistant.current = false;
                window.dispatchEvent(new CustomEvent('open-josyln'));
                return;
              }
              const opener = returnFocus.current;
              if (opener?.isConnected && opener.offsetWidth) opener.focus({ preventScroll: true });
              else document.querySelector('.bshell-fab')?.focus({ preventScroll: true });
            }}
          >
        <Dialog.Title className="sr-only">Baddie.id navigation</Dialog.Title>
        <header className="bshell-head">
          <BaddieBrand to="/" suffix=".id" size="sm" onClick={closeMenu} />
          <span className="bshell-head-actions">
            <Link to={settingsTo} className="bshell-iconbtn" onClick={closeMenu} aria-label={user ? 'Creator Studio' : 'Sign in to Creator Studio'}>
              <Settings size={17} aria-hidden="true" />
            </Link>
            <Dialog.Close ref={closeButton} type="button" className="bshell-iconbtn" aria-label="Close navigation">
              <X size={17} aria-hidden="true" />
            </Dialog.Close>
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
          <BaddieMenuGroups user={user} handle={handle} pathname={pathname} onSelect={closeMenu} />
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

          <div className="bshell-new-panel" id="bshell-new-panel" hidden={!newOpen}>
            <Link to={vibesCreateHref(!!user)} className="bshell-new-choice" onClick={closeMenu}>
              <span className="bshell-row-mark"><Play size={14} aria-hidden="true" /></span>
              <span className="bshell-row-copy"><strong>Create a reel</strong><small>Upload, record or link a BaddieVibe</small></span>
            </Link>
            <Link to={settingsTo} className="bshell-new-choice" onClick={closeMenu}>
              <span className="bshell-row-mark"><User size={14} aria-hidden="true" /></span>
              <span className="bshell-row-copy"><strong>Update your profile</strong><small>Photo, bio and links</small></span>
            </Link>
          </div>

          {user && <h2 className="bshell-label">Pinned reels</h2>}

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

        <footer className={user ? 'bshell-foot' : 'bshell-foot is-guest'}>
          {user ? (
            <button type="button" className="bshell-foot-link" onClick={() => { closeMenu(); logout(); }}>
              <LogOut size={15} aria-hidden="true" /> Sign out
            </button>
          ) : (
            <>
              <Link to="/login" className="bshell-foot-link" onClick={closeMenu}>Sign in</Link>
              <Link to="/register" className="bshell-foot-link is-cta" onClick={closeMenu}>
                <LogIn size={15} aria-hidden="true" /> Create account
              </Link>
            </>
          )}
        </footer>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}