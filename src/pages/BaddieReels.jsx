import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import useDebouncedValue from "@/hooks/useDebouncedValue";
import useVibesFeed from "@/components/vibes/feed/useVibesFeed";
import VibesActionSheet from "@/components/vibes/feed/VibesActionSheet";
import VibesCreateSheet from "@/components/vibes/feed/VibesCreateSheet";
import ReelsBrandHeader from "@/components/reels/branded/ReelsBrandHeader";
import ReelsHero from "@/components/reels/branded/ReelsHero";
import ReelsDesktopPanel from "@/components/reels/branded/ReelsDesktopPanel";
import ReelsSnapFeed from "@/components/reels/branded/ReelsSnapFeed";
import ReelsBottomNav from "@/components/reels/branded/ReelsBottomNav";
import ReelsDiscoverSheet from "@/components/reels/branded/ReelsDiscoverSheet";
import ReelsMoreSheet from "@/components/reels/branded/ReelsMoreSheet";
import ReelsEmpty from "@/components/reels/branded/ReelsEmpty";
import { REEL_FEED_TABS } from "@/components/reels/branded/reelsCategories";
import useReelsSectionSwipe from "@/components/reels/branded/useReelsSectionSwipe";
import "@/components/vibes/feed/VibesFeed.css";
import "@/components/reels/branded/reels-brand.css";
import "@/components/reels/branded/reels-mobile.css";
import "@/components/reels/branded/reels-editorial.css";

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
  useEffect(() => { document.body.classList.add("br-page-open"); return () => document.body.classList.remove("br-page-open"); }, []);
  const [tab, setTab] = useState("for_you");
  const sectionSwipe = useReelsSectionSwipe((direction) => {
    const next = REEL_FEED_TABS[REEL_FEED_TABS.findIndex(({ id }) => id === tab) + direction];
    if (!next) return;
    setTab(next.id);
    window.base44NativeBridge?.haptics?.selection();
  });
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

  const accountPath = user ? "/dashboard" : "/register";

  // Reset the scroll after changing filters; an explicit deep link still takes priority.
  useEffect(() => { document.getElementById("br-reels-scroll")?.scrollTo({ top: 0, behavior: "auto" }); }, [tab, theme, debouncedSearch]);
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
      window.location.href = "/login?returnTo=%2Fvibes%3Fcreate%3D1";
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

  // The hero's backdrop is the newest real reel of the current feed. With no
  // reels it falls back to the branded gradient and claims nothing.
  const hero = (
    <ReelsHero
      featured={items[0] || null}
      theme={theme}
      onTheme={chooseTheme}
      onWatch={scrollToFeed}
      accountPath={accountPath}
    />
  );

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
        onTab={setTab}
        theme={theme}
        onTheme={chooseTheme}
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

      <div className="br-stage" {...sectionSwipe}>
        <ReelsDesktopPanel side="left" theme={theme} onTheme={chooseTheme} onDiscover={() => setDiscover(true)} />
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
          <div className="br-scroll br-scroll-empty" id="br-reels-scroll">
            <div id="br-feed-start" className="br-feed-anchor" aria-hidden="true" />
            <div className="br-state-block">{state}</div>
            {!restricted && !failed && !feed.isPending && !query && theme === "" && tab === "for_you" && hero}
          </div>
        )}
        <ReelsDesktopPanel side="right" onCreate={openCreate} user={user} />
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