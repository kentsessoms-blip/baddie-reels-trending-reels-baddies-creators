import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import useDebouncedValue from "@/hooks/useDebouncedValue";
import useVibesFeed from "@/components/vibes/feed/useVibesFeed";
import VibesActionSheet from "@/components/vibes/feed/VibesActionSheet";
import VibesCreateSheet from "@/components/vibes/feed/VibesCreateSheet";
import ReelsBrandHeader from "@/components/reels/branded/ReelsBrandHeader";
import ReelsSnapFeed from "@/components/reels/branded/ReelsSnapFeed";
import ReelsMoreSheet from "@/components/reels/branded/ReelsMoreSheet";
import ReelsEmpty from "@/components/reels/branded/ReelsEmpty";
import "@/components/vibes/feed/VibesFeed.css";
import "@/components/reels/branded/reels-brand.css";

// Baddie Reels — the /reels destination (the future BaddieReels.com landing).
//
// Same app, same account, same stored reels: this page reads the existing
// published-reel feed and reuses the existing engagement, moderation and
// upload functions. It adds a Baddie Reels branded shell and a mobile-first
// one-reel-per-screen player, and leaves /vibes exactly as it was.
export default function BaddieReels() {
  const { user } = useAuth();
  const [tab, setTab] = useState("for_you");
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [action, setAction] = useState(null);
  const [more, setMore] = useState(null);
  const [creating, setCreating] = useState(false);

  const feed = useVibesFeed(tab, "all", debouncedSearch, "videos");
  const items = feed.items || [];
  const restricted = !!feed.data?.restricted;
  const failed = feed.isError || !!feed.data?.error;
  const query = debouncedSearch.trim();

  const toggleSearch = () => {
    setSearchOpen((open) => {
      if (open) setSearch("");
      return !open;
    });
  };

  const onSearchTag = (tag) => {
    setSearchOpen(true);
    setSearch(tag ? `#${tag}` : "");
  };

  const onAction = (type, vibe) => {
    if (type === "more") {
      setMore(vibe);
      return;
    }
    setAction({ type, vibe });
  };

  const openCreate = () => {
    if (!user) {
      window.location.href = "/login?returnTo=%2Freels";
      return;
    }
    setCreating(true);
  };

  return (
    <main className="br-shell">
      <ReelsBrandHeader
        tab={tab}
        onTab={setTab}
        searchOpen={searchOpen}
        search={search}
        onSearch={setSearch}
        onToggleSearch={toggleSearch}
        onCreate={openCreate}
      />

      {query && <p className="br-searchnote" role="status">Results for <strong>{query}</strong></p>}

      <div className="br-stage">
        {restricted ? (
          <ReelsEmpty kind="restricted" reason={feed.data?.reason} />
        ) : feed.isPending ? (
          <div className="br-loading" role="status">
            <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
            <span className="sr-only">Loading Baddie Reels</span>
          </div>
        ) : failed ? (
          <ReelsEmpty kind="error" onRetry={() => feed.refetch()} />
        ) : items.length ? (
          <ReelsSnapFeed
            items={items}
            user={user}
            onAction={onAction}
            onSearchTag={onSearchTag}
            hasMore={!!feed.hasNextPage}
            loadingMore={feed.isFetchingNextPage}
            onLoadMore={() => feed.fetchNextPage()}
          />
        ) : (
          <ReelsEmpty
            kind={query ? "no-results" : "empty"}
            tab={tab}
            query={query}
            signedIn={!!user}
            onClearSearch={() => setSearch("")}
          />
        )}
      </div>

      <VibesActionSheet action={action} user={user} onClose={() => setAction(null)} onAction={(type, vibe) => setAction({ type, vibe })} />
      {more && (
        <ReelsMoreSheet
          key={more.id}
          vibe={more}
          user={user}
          onClose={() => setMore(null)}
        />
      )}
      <VibesCreateSheet open={creating} user={user} onClose={() => setCreating(false)} />
    </main>
  );
}