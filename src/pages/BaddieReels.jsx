import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import useDebouncedValue from "@/hooks/useDebouncedValue";
import useVibesFeed from "@/components/vibes/feed/useVibesFeed";
import VibesActionSheet from "@/components/vibes/feed/VibesActionSheet";
import VibesCreateSheet from "@/components/vibes/feed/VibesCreateSheet";
import ReelsBrandHeader from "@/components/reels/branded/ReelsBrandHeader";
import { Link } from "react-router-dom";
import { REEL_CATEGORIES } from "@/components/reels/branded/reelsCategories";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import ReelsSnapFeed from "@/components/reels/branded/ReelsSnapFeed";
import ReelsBottomNav from "@/components/reels/branded/ReelsBottomNav";
import ReelsDiscoverSheet from "@/components/reels/branded/ReelsDiscoverSheet";
import ReelsMoreSheet from "@/components/reels/branded/ReelsMoreSheet";
import ReelsEmpty from "@/components/reels/branded/ReelsEmpty";
import "@/components/vibes/feed/VibesFeed.css";
import "@/components/reels/branded/reels-brand.css";
import "@/components/reels/branded/reels-mobile.css";

const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const scrollToFeed = () =>
  document.getElementById("br-feed-start")?.scrollIntoView({
    behavior: prefersReduced() ? "auto" : "smooth",
    block: "start",
  });

const scrollToTop = () =>
  document.getElementById("br-reels-scroll")?.scrollTo({
    top: 0,
    behavior: prefersReduced() ? "auto" : "smooth",
  });

// Baddie Reels — the /reels destination.
//
// Same app, same account, same stored reels: this page reads the existing
// published-reel feed and reuses the existing engagement, moderation and upload
// functions. It adds a Baddie Reels branded, video-first experience and leaves
// /vibes/welcome as the separate BaddieVibes welcome page.
export default function BaddieReels() {
  const { user } = useAuth();
  useSeoMeta({ title: "Baddie Reels | Watch, Discover & Connect", description: "Discover public Reels from Baddie creators and explore their links and profiles.", path: "/reels", siteName: "BaddieReels", image: undefined, robots: undefined, canonicalUrl: undefined });
  const [tab, setTab] = useState("for_you");
  const [theme, setTheme] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [action, setAction] = useState(null);
  const [more, setMore] = useState(null);
  const [creating, setCreating] = useState(false);
  const [discover, setDiscover] = useState(false);

  const feed = useVibesFeed(tab, theme, debouncedSearch, "videos");
  const items = feed.items || [];
  const restricted = !!feed.data?.restricted;
  const failed = feed.isError || !!feed.data?.error;
  const query = debouncedSearch.trim();
  const hasFeed = !restricted && !failed && !feed.isPending && items.length > 0;


  // A homepage card opens this feed at its own reel (?v=<reel id>).
  const deepLinkReel = new URLSearchParams(window.location.search).get("v");
  useEffect(() => {
    if (!deepLinkReel || !items.length) return;
    document.getElementById(`reel-${deepLinkReel}`)?.scrollIntoView({ block: "start" });
  }, [deepLinkReel, items.length]);

  const toggleSearch = () => {
    setSearchOpen((open) => {
      if (open) setSearch("");
      return !open;
    });
  };

  const openCreate = () => {
    if (!user) {
      window.location.href = "/login?returnTo=%2Freels";
      return;
    }
    setCreating(true);
  };

  const chooseTheme = (id) => {
    setTheme(id);
    scrollToFeed();
  };

  const chooseTag = (tag) => {
    setSearchOpen(true);
    setSearch(tag ? `#${tag}` : "");
    scrollToFeed();
  };

  const onAction = (type, vibe) => {
    if (type === "more") {
      setMore(vibe);
      return;
    }
    setAction({ type, vibe });
  };

  const state = restricted ? (
    <ReelsEmpty kind="restricted" reason={feed.data?.reason} />
  ) : feed.isPending ? (
    <div className="br-loading" role="status">
      <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
      <span className="sr-only">Loading Baddie Reels</span>
    </div>
  ) : failed ? (
    <ReelsEmpty kind="error" onRetry={() => feed.refetch()} />
  ) : (
    <ReelsEmpty
      kind={query ? "no-results" : "empty"}
      tab={tab}
      query={query}
      signedIn={!!user}
      onClearSearch={() => setSearch("")}
      onCreate={openCreate}
    />
  );

  return (
    <main className="br-shell">
      <ReelsBrandHeader
        tab={tab}
        onTab={(value) => { setTab(value); scrollToTop(); }}
        searchOpen={searchOpen}
        search={search}
        onSearch={setSearch}
        onToggleSearch={toggleSearch}
        onCreate={openCreate}
        onDiscover={() => setDiscover(true)}
        onReels={scrollToTop}
        user={user}
      />

      {query && <p className="br-searchnote" role="status">Results for <strong>{query}</strong></p>}

      <div className="br-category-bar" aria-label="Reel categories">
        {REEL_CATEGORIES.map(category => <button key={category.id || "all"} type="button" aria-pressed={theme === category.id} onClick={() => chooseTheme(category.id)} className={theme === category.id ? "br-cat br-cat-on" : "br-cat"}>{category.label}</button>)}
      </div>
      <div className="br-stage">
        {hasFeed ? (
          <ReelsSnapFeed
            items={items}
            user={user}
            onAction={onAction}
            onSearchTag={chooseTag}
            hasMore={!!feed.hasNextPage}
            loadingMore={feed.isFetchingNextPage}
            onLoadMore={() => feed.fetchNextPage()}
          />
        ) : (
          <div className="br-scroll">
            <div id="br-feed-start" className="br-feed-anchor" aria-hidden="true" />
            <div className="br-state-block">{state}</div>
          </div>
        )}
        <aside className="br-desktop-discovery" aria-label="Explore Baddie Reels">
          <h2>Explore</h2>
          <p>Discover creators and the links behind their content.</p>
          <button type="button" className="br-cta br-cta-primary" onClick={() => setDiscover(true)}>Browse creators & topics</button>
          <Link to="/link-in-bio" className="br-context-link">Create a BaddieLink</Link>
          <Link to="/pricing" className="br-context-link">Creator plans</Link>
        </aside>
      </div>

      <ReelsBottomNav
        user={user}
        onDiscover={() => setDiscover(true)}
        onCreate={openCreate}
        onReels={scrollToTop}
      />

      <VibesActionSheet
        action={action}
        user={user}
        onClose={() => setAction(null)}
        onAction={(type, vibe) => setAction({ type, vibe })}
      />
      {more && (
        <ReelsMoreSheet key={more.id} vibe={more} user={user} onClose={() => setMore(null)} />
      )}
      <ReelsDiscoverSheet
        open={discover}
        onClose={() => setDiscover(false)}
        items={items}
        theme={theme}
        onTheme={chooseTheme}
        onSearchTag={chooseTag}
      />
      <VibesCreateSheet open={creating} user={user} onClose={() => setCreating(false)} />
    </main>
  );
}
