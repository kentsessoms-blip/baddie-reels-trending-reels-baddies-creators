import React, { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import { VIBES_PAGE_META } from "@/lib/vibesRoutes";
import useVibesFeed from "@/components/vibes/feed/useVibesFeed";
import VibesCreateSheet from "@/components/vibes/feed/VibesCreateSheet";
import VibesActionSheet from "@/components/vibes/feed/VibesActionSheet";
import VibesNotificationsSheet from "@/components/vibes/feed/VibesNotificationsSheet";
import VibesPremiereHero from "@/components/vibes/home/VibesPremiereHero";
import VibesPremiereGallery from "@/components/vibes/home/VibesPremiereGallery";
import VibesPremierePhone from "@/components/vibes/home/VibesPremierePhone";
import VibesSearchBar from "@/components/vibes/home/VibesSearchBar";
import VibesPremiereFeed from "@/components/vibes/home/VibesPremiereFeed";
import useDebouncedValue from "@/hooks/useDebouncedValue";
import VibesFooterLine from "@/components/vibes/VibesFooterLine";
import "@/components/vibes/feed/VibesFeed.css";
import "@/components/vibes/home/vibes-premiere.css";
import "@/components/vibes/home/vibes-mobile.css";

export default function BaddieVibes() {
  const { user } = useAuth();
  const [tab, setTab] = useState("for_you");
  const [theme, setTheme] = useState("all");
  const [creating, setCreating] = useState(false);
  const [action, setAction] = useState(null);
  const [focusedVibeId, setFocusedVibeId] = useState(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const feed = useVibesFeed(tab, theme, debouncedSearch);
  const failed = feed.isError || !!feed.data?.error;
  useSeoMeta(VIBES_PAGE_META["/vibes"]);
  const watch = (vibe) => {
    setFocusedVibeId(vibe?.id || null);
    document.getElementById("live-vibes")?.scrollIntoView({ behavior: "smooth" });
  };
  const onSearchTag = (tag) => {
    setSearch(tag ? `#${tag}` : "");
    document.getElementById("live-vibes")?.scrollIntoView({ behavior: "smooth" });
  };
  return <main className="vp-page" data-baddievibes-feed>
    <VibesPremiereHero onWatch={watch} user={user} />
    <VibesSearchBar search={search} onSearch={setSearch} />
    <VibesPremiereGallery tab={tab} onTab={setTab} items={feed.items} onWatch={watch} onAction={(type, vibe) => setAction({ type, vibe })} />
    <VibesPremierePhone items={feed.items} onAction={(type, vibe) => setAction({ type, vibe })} />
    <VibesPremiereFeed feed={feed} failed={failed} tab={tab} onTab={setTab} theme={theme} onTheme={setTheme} search={search} onSearch={setSearch} user={user} creating={creating} action={action} focusedVibeId={focusedVibeId} onCreate={() => setCreating(true)} onAction={(type, vibe) => setAction({ type, vibe })} onNotifications={() => setNotificationsOpen(true)} onSearchTag={onSearchTag} hasMore={feed.hasNextPage} loadingMore={feed.isFetchingNextPage} onLoadMore={feed.fetchNextPage} />
    <VibesFooterLine />
    <VibesCreateSheet open={creating} user={user} onClose={() => setCreating(false)} />
    <VibesActionSheet action={action} user={user} onClose={() => setAction(null)} />
    <VibesNotificationsSheet open={notificationsOpen} user={user} onClose={() => setNotificationsOpen(false)} />
  </main>;
}