import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import { VIBES_PAGE_META } from "@/lib/vibesRoutes";
import { hasVibesCreateIntent, clearVibesCreateIntent, vibesCreateHref, resolveVibesCreateIntent } from "@/lib/vibesCreateIntent";
import useVibesFeed from "@/components/vibes/feed/useVibesFeed";
import VibesCreateSheet from "@/components/vibes/feed/VibesCreateSheet";
import VibesActionSheet from "@/components/vibes/feed/VibesActionSheet";
import VibesNotificationsSheet from "@/components/vibes/feed/VibesNotificationsSheet";
import VibesPremiereFeed from "@/components/vibes/home/VibesPremiereFeed";
import VibesMasthead from "@/components/vibes/home/VibesMasthead";
import useDebouncedValue from "@/hooks/useDebouncedValue";
import VibesFooterLine from "@/components/vibes/VibesFooterLine";
import "@/components/vibes/feed/VibesFeed.css";
import "@/components/vibes/home/vibes-premiere.css";
import "@/components/vibes/home/vibes-mobile.css";
import "@/components/vibes/home/vibes-desktop.css";

export default function BaddieVibes() {
  const { user, isLoadingAuth } = useAuth();
  const [tab, setTab] = useState("for_you");
  const [theme, setTheme] = useState(() => { const p = new URLSearchParams(window.location.search); const t = p.get("theme"); return ["all", "lifestyle", "business", "beauty"].includes(t) ? t : "all"; });
  const [creating, setCreating] = useState(false);
  const [action, setAction] = useState(null);
  const [focusedVibeId, setFocusedVibeId] = useState(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const feed = useVibesFeed(tab, theme, debouncedSearch);
  const failed = feed.isError || !!feed.data?.error;
  useSeoMeta(VIBES_PAGE_META["/vibes"]);
  // Canonical creation intent (?create=1) — consumed once, so a refresh, the
  // browser Back button, or closing the composer can never reopen it and never
  // creates a duplicate draft/upload. Signed-in members get the existing
  // composer; logged-out visitors sign in first and resume creation here.
  const createIntent = hasVibesCreateIntent();
  const intentConsumed = useRef(false);
  useEffect(() => {
    const resolution = resolveVibesCreateIntent({ user, isLoadingAuth, intent: createIntent });
    if (resolution === "idle" || resolution === "wait" || intentConsumed.current) return;
    intentConsumed.current = true;
    if (resolution === "redirect-login") { window.location.replace(vibesCreateHref(false)); return; }
    clearVibesCreateIntent();
    setCreating(true);
  }, [createIntent, isLoadingAuth, user]);
  const onSearchTag = (tag) => {
    setSearch(tag ? `#${tag}` : "");
    document.getElementById("live-vibes")?.scrollIntoView({ behavior: "smooth" });
  };
  return <main className="vp-page" data-baddievibes-feed>
    <VibesMasthead user={user} onCreate={() => setCreating(true)} />
    <VibesPremiereFeed feed={feed} failed={failed} tab={tab} onTab={setTab} theme={theme} onTheme={setTheme} search={search} onSearch={setSearch} user={user} creating={creating} action={action} focusedVibeId={focusedVibeId} onCreate={() => setCreating(true)} onAction={(type, vibe) => setAction({ type, vibe })} onNotifications={() => setNotificationsOpen(true)} onSearchTag={onSearchTag} hasMore={feed.hasNextPage} loadingMore={feed.isFetchingNextPage} onLoadMore={feed.fetchNextPage} />
    <VibesFooterLine />
    <VibesCreateSheet open={creating} user={user} onClose={() => setCreating(false)} />
    <VibesActionSheet action={action} user={user} onClose={() => setAction(null)} />
    <VibesNotificationsSheet open={notificationsOpen} user={user} onClose={() => setNotificationsOpen(false)} />
  </main>;
}