import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import { VIBES_PAGE_META } from "@/lib/vibesRoutes";
import { hasVibesCreateIntent, clearVibesCreateIntent, readVibesCreateAction, vibesCreateHrefFor, resolveVibesCreateIntent } from "@/lib/vibesCreateIntent";
import { readVibesContentTab, contentTabSearch, VIBES_CONTENT_TAB_DEFAULT } from "@/lib/vibesContentTabs";
import useMobileLayout from "@/hooks/useMobileLayout";
import useVibesFeed from "@/components/vibes/feed/useVibesFeed";
import VibesCreateSheet from "@/components/vibes/feed/VibesCreateSheet";
import VibesActionSheet from "@/components/vibes/feed/VibesActionSheet";
import VibesNotificationsSheet from "@/components/vibes/feed/VibesNotificationsSheet";
import VibesMessagesSheet from "@/components/vibes/feed/VibesMessagesSheet";
import VibesPremiereFeed from "@/components/vibes/home/VibesPremiereFeed";
import VibesMasthead from "@/components/vibes/home/VibesMasthead";
import useDebouncedValue from "@/hooks/useDebouncedValue";
import VibesFooterLine from "@/components/vibes/VibesFooterLine";
import { base44 } from "@/api/base44Client";
import "@/components/vibes/feed/VibesFeed.css";
import "@/components/vibes/home/vibes-premiere.css";
import "@/components/vibes/home/vibes-mobile.css";
import "@/components/vibes/home/vibes-desktop.css";
import "@/components/vibes/home/vibes-content-tabs.css";
import "@/components/vibes/home/vibes-editorial.css";

export default function BaddieVibes() {
  const { user, isLoadingAuth } = useAuth();
  const [tab, setTab] = useState("for_you");
  // Mobile opens on the watch feed — one video at a time; desktop keeps Posts.
  const mobile = useMobileLayout(767);
  const defaultContentTab = mobile ? "videos" : VIBES_CONTENT_TAB_DEFAULT;
  // Which content the page shows: Posts (grid), Videos (the player feed),
  // Reposts and Tagged. Kept in the URL so a refresh, a shared link or the
  // browser Back button land back on the same tab, exactly as ?theme= behaves.
  const [contentTab, setContentTab] = useState(() => readVibesContentTab(window.location.search, defaultContentTab));
  const [theme, setTheme] = useState(() => { const p = new URLSearchParams(window.location.search); const t = p.get("theme"); return ["all", "lifestyle", "business", "beauty"].includes(t) ? t : "all"; });
  const [creating, setCreating] = useState(false);
  // Which composer mode an entry point asked for (null = plain composer).
  const [createAction, setCreateAction] = useState(null);
  const [action, setAction] = useState(null);
  const [focusedVibeId, setFocusedVibeId] = useState(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  // The followers-only inbox: the conversation list, or one thread opened from
  // an activity alert, an email link, or a creator's profile.
  const [messagesOpen, setMessagesOpen] = useState(false);
  const [messageTarget, setMessageTarget] = useState(null);
  const [messageConversationId, setMessageConversationId] = useState("");
  const [unreadMessages, setUnreadMessages] = useState(0);
  // Unread activity (new follows, likes, comments) so the Activity entry point
  // itself says something is waiting. Refreshed when the sheet closes and on a
  // slow interval, so a new follower shows up without reloading the page.
  const [unreadActivity, setUnreadActivity] = useState(0);
  const loadUnreadActivity = () => {
    if (!user) { setUnreadActivity(0); return; }
    base44.functions.invoke("manageVibeNotifications", { action: "list" })
      .then((res) => setUnreadActivity(Number(res.data?.unread || 0)))
      .catch(() => {});
  };
  const loadUnreadMessages = () => {
    if (!user) { setUnreadMessages(0); return; }
    base44.functions.invoke("manageMessages", { action: "unread" })
      .then((res) => setUnreadMessages(Number(res.data?.unread || 0)))
      .catch(() => {});
  };
  useEffect(() => { loadUnreadActivity(); loadUnreadMessages(); }, [user?.id]);
  useEffect(() => {
    if (!user) return;
    const timer = setInterval(() => { loadUnreadActivity(); loadUnreadMessages(); }, 60000);
    return () => clearInterval(timer);
  }, [user?.id]);
  const openMessages = (options = {}) => {
    setMessageTarget(options.target || null);
    setMessageConversationId(options.conversationId || "");
    setMessagesOpen(true);
  };
  const closeMessages = () => {
    setMessagesOpen(false);
    setMessageTarget(null);
    setMessageConversationId("");
    loadUnreadMessages();
  };
  // A creator's profile hands the target over in navigation state; an alert
  // email links straight to one thread with ?messages=1&thread=<id>.
  const location = useLocation();
  const navigate = useNavigate();
  // The tab the address bar selects, so Back/Forward and a refresh agree with
  // what is on screen.
  useEffect(() => {
    const fromUrl = readVibesContentTab(location.search, defaultContentTab);
    setContentTab((current) => (current === fromUrl ? current : fromUrl));
  }, [location.search, defaultContentTab]);
  const changeContentTab = (key) => {
    setContentTab(key);
    navigate({ pathname: location.pathname, search: contentTabSearch(location.search, key) });
  };
  const messageEntryHandled = useRef(false);
  useEffect(() => {
    if (messageEntryHandled.current) return;
    const incoming = location.state?.messageTarget;
    const params = new URLSearchParams(window.location.search);
    const linked = params.get("messages");
    if (!incoming && !linked) return;
    messageEntryHandled.current = true;
    openMessages({ target: incoming, conversationId: linked ? (params.get("thread") || "") : "" });
  }, [location.state]);
  const feed = useVibesFeed(tab, theme, debouncedSearch, contentTab);
  const failed = feed.isError || !!feed.data?.error;
  useSeoMeta(VIBES_PAGE_META["/vibes"]);
  // Canonical creation intent (?create=1[&intent=upload|record|link]) —
  // consumed once, so a refresh, the browser Back button, or closing the
  // composer can never reopen it and never creates a duplicate draft/upload.
  // Signed-in members get the existing composer in the requested mode;
  // logged-out visitors sign in first and resume at that same mode.
  const intentConsumed = useRef(false);
  const openComposer = (mode = null) => { setCreateAction(mode); setCreating(true); };
  useEffect(() => {
    // Read the mode while the URL still carries it, then strip the whole intent.
    const requested = readVibesCreateAction();
    const resolution = resolveVibesCreateIntent({ user, isLoadingAuth, intent: hasVibesCreateIntent() });
    if (resolution === "idle" || resolution === "wait" || intentConsumed.current) return;
    intentConsumed.current = true;
    if (resolution === "redirect-login") { window.location.replace(vibesCreateHrefFor(requested, false)); return; }
    clearVibesCreateIntent();
    openComposer(requested);
  }, [isLoadingAuth, user]);
  const onSearchTag = (tag) => {
    setSearch(tag ? `#${tag}` : "");
    document.getElementById("live-vibes")?.scrollIntoView({ behavior: "smooth" });
  };
  return <main className="vp-page" data-layout={mobile ? "watch" : "discovery"} data-baddievibes-feed>
    <VibesMasthead user={user} onCreate={openComposer} />
    <VibesPremiereFeed feed={feed} failed={failed} tab={tab} onTab={setTab} contentTab={contentTab} onContentTab={changeContentTab} theme={theme} onTheme={setTheme} search={search} onSearch={setSearch} user={user} creating={creating} action={action} focusedVibeId={focusedVibeId} onCreate={openComposer} onAction={(type, vibe) => setAction({ type, vibe })} onNotifications={() => setNotificationsOpen(true)} unreadCount={unreadActivity} activityOpen={notificationsOpen} unreadMessages={unreadMessages} onSearchTag={onSearchTag} hasMore={feed.hasNextPage} loadingMore={feed.isFetchingNextPage} onLoadMore={feed.fetchNextPage} />
    <VibesFooterLine />
    <VibesCreateSheet open={creating} user={user} initialAction={createAction} onClose={() => { setCreating(false); setCreateAction(null); }} />
    <VibesActionSheet action={action} user={user} onClose={() => setAction(null)} onAction={(type, vibe) => setAction({ type, vibe })} />
    <VibesNotificationsSheet open={notificationsOpen} user={user} onClose={() => { setNotificationsOpen(false); loadUnreadActivity(); }} onOpenConversation={(conversationId) => { setNotificationsOpen(false); loadUnreadActivity(); openMessages({ conversationId }); }} onOpenProfile={(username) => { setNotificationsOpen(false); loadUnreadActivity(); navigate(`/${encodeURIComponent(username)}`); }} />
    <VibesMessagesSheet open={messagesOpen} user={user} initialConversationId={messageConversationId} target={messageTarget} onClose={closeMessages} />
  </main>;
}