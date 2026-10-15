import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Film, Loader2, Lock, RefreshCw, Sparkles } from "lucide-react";
import ReelFeedCard from "@/components/reels/ReelFeedCard";
import ReelEmbedModal from "@/components/reels/ReelEmbedModal";
import { reelCall, reelDeviceType, reelViewerSession } from "@/lib/reels";
import { useSeoMeta } from "@/hooks/useSeoMeta";

// /vibes — the public BaddieVibes feed (the feature formerly called Baddie Reels).
//
// Phase 1 is embed-first: no video is hosted and nothing autoplays. Only vibes a
// human approved reach this page (the server enforces that), and a card embeds
// its third-party player only when a viewer taps it.

const TABS = [
  { id: "new", label: "Newest" },
  { id: "trending", label: "Trending" },
];

export default function BaddieVibes() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("new");
  const [active, setActive] = useState(null);

  useSeoMeta({
    title: "BaddieVibes | Short videos from Baddies around the world",
    description:
      "BaddieVibes is the BaddieLink short-video feed. Tap a vibe to watch it on TikTok, Instagram or YouTube — nothing plays automatically. Adding your own vibes is a Premium feature.",
    path: "/vibes",
  });

  const load = async () => {
    setLoading(true);
    try {
      setData(await reelCall("getReelsFeed", {}));
    } catch {
      setData({ restricted: true, reason: "unavailable" });
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openReel = (reel) => {
    setActive(reel);
    reelCall("recordReelTap", {
      reel_id: reel.id,
      surface: "reels_feed",
      viewer_session: reelViewerSession(),
      device_type: reelDeviceType(),
    }).catch(() => {});
  };

  const items = data?.restricted ? [] : tab === "trending" ? data?.trending || [] : data?.items || [];

  return (
    <div className="min-h-screen bg-[#07070b] text-white">
      <header className="sticky top-0 z-20 border-b border-white/5 bg-[#07070b]/90 backdrop-blur">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="font-serif text-lg font-semibold text-white">
            BaddieLink<sup className="ml-0.5 text-[8px]">™</sup>
          </Link>
          <button
            type="button"
            onClick={load}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 px-3 text-xs font-semibold text-white/70 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-lg px-4 pb-16 pt-6">
        <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1 text-[11px] text-white/40">
          <Link to="/" className="transition hover:text-white/70 focus:outline-none focus-visible:underline">
            BaddieLink
          </Link>
          <ChevronRight className="h-3 w-3" aria-hidden="true" />
          <span className="font-semibold text-white/70">BaddieVibes</span>
        </nav>

        <div className="mb-1 flex items-center gap-2">
          <Film className="h-5 w-5 text-fuchsia-400" />
          <h1 className="font-heading text-2xl font-black tracking-tight">BaddieVibes</h1>
        </div>
        <p className="text-xs leading-relaxed text-white/50">
          Short videos from Baddies around the world. Nothing plays until you tap it — every vibe opens on the platform
          it was posted to.
        </p>

        {data && !data.restricted && !data.viewer?.premium && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-fuchsia-400/25 bg-fuchsia-500/10 p-3">
            <Sparkles className="h-4 w-4 shrink-0 text-fuchsia-300" />
            <p className="min-w-0 flex-1 text-[11px] leading-relaxed text-white/70">
              BaddieVibes is a Premium feature ($10/mo): members add their TikTok, Instagram Reels and YouTube Shorts
              links, pin a favourite to the top of their profile, and take the Featured spot in this feed.
            </p>
            <Link to="/pricing" className="rounded-full bg-fuchsia-500 px-3 py-1.5 text-[11px] font-bold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-300">
              Go Premium
            </Link>
          </div>
        )}

        <div className="mt-5 flex gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 ${
                tab === t.id ? "border border-fuchsia-500/30 bg-fuchsia-500/20 text-fuchsia-200" : "text-white/50 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading && (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-white/40" />
          </div>
        )}

        {!loading && data?.restricted && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5 text-center">
            <Lock className="mx-auto h-5 w-5 text-white/50" />
            <p className="mt-2 text-sm font-bold">
              {data.reason === "limited_testing" ? "BaddieVibes is in private testing" : "BaddieVibes isn’t live yet"}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-white/50">
              The feed opens once the feature switch and public launch gate are enabled in the BaddieVibes settings.
            </p>
          </div>
        )}

        {!loading && !data?.restricted && (
          <div className="mt-5 space-y-3">
            {items.length === 0 && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
                <p className="text-sm font-semibold text-white/80">
                  {tab === "trending" ? "No trends yet" : "No vibes in the feed yet"}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-white/50">
                  {tab === "trending"
                    ? "Trending fills in once members' vibes start getting tapped."
                    : "Members add their TikTok, Instagram and YouTube links from their dashboard, and each one joins the feed after review."}
                </p>
              </div>
            )}
            {items.map((reel, index) => (
              <ReelFeedCard key={reel.id} reel={reel} rank={tab === "trending" ? index + 1 : undefined} onOpen={openReel} />
            ))}
          </div>
        )}

        <p className="mt-8 text-center text-[10px] uppercase tracking-[0.18em] text-white/30">
          Vibes open on TikTok, Instagram and YouTube
        </p>
      </div>

      <ReelEmbedModal reel={active} open={!!active} onClose={() => setActive(null)} />
    </div>
  );
}