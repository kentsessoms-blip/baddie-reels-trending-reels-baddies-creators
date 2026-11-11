import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import usePublicVibes from "@/hooks/usePublicVibes";
import PublicVibeCard from "@/components/vibes/PublicVibeCard";
import ReelEmbedModal from "@/components/reels/ReelEmbedModal";
import HomeVibesCta from "@/components/home/HomeVibesCta";
import { reelCall, reelDeviceType, reelIsPlayable, reelViewerSession } from "@/lib/reels";

export default function HomeVibesCarousel() {
  const { isAuthenticated } = useAuth();
  const { items, spotsLeft, loading, counterError, feedError, refreshFeed } = usePublicVibes(12);
  const [active, setActive] = useState(null);
  const open = (vibe) => {
    reelCall("recordReelTap", { reel_id: vibe.id, surface: "reels_feed", viewer_session: reelViewerSession(), device_type: reelDeviceType() }).catch(() => {});
    // Every entry with a real source opens in the in-app player — an uploaded
    // file, a Mux upload or a supported platform embed alike. Opening an embed
    // in a new tab was what left a tapped card looking blank in an in-app
    // browser, where the popup is blocked.
    if (reelIsPlayable(vibe)) setActive(vibe);
    else if (vibe.url) window.open(vibe.url, "_blank", "noopener,noreferrer");
  };
  return (
    <section aria-labelledby="home-vibes-title" className="bg-vibes-surface px-5 py-16 text-vibes-paper sm:px-8 lg:py-24">
      <div className="mx-auto max-w-[1280px]">
        <div className="flex items-end justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[.24em] text-vibes-pink">Latest approved</p><h2 id="home-vibes-title" className="mt-2 font-vibes-display text-4xl font-bold sm:text-5xl">BaddieVibes</h2></div><Link to="/vibes" className="text-sm font-bold text-vibes-paper/70 hover:text-vibes-paper">Explore</Link></div>
        <div className="mt-8 flex snap-x gap-4 overflow-x-auto pb-4" aria-live="polite">
          {loading && [0, 1, 2].map((item) => <div key={item} className="aspect-video w-full shrink-0 animate-pulse rounded-3xl bg-vibes-panel md:aspect-[9/16] md:w-56" />)}
          {!loading && items.map((vibe) => <PublicVibeCard key={vibe.id} vibe={vibe} onOpen={open} className="w-full shrink-0 snap-start md:w-64" />)}
          {!loading && feedError && <div role="status" className="rounded-3xl border border-vibes-paper/15 bg-vibes-panel p-8 text-sm text-vibes-muted">Vibes could not be loaded. <button type="button" onClick={() => refreshFeed()} className="ml-2 font-bold text-vibes-paper underline">Try again</button></div>}
          {!loading && !feedError && items.length === 0 && <div role="status" className="grid aspect-video w-full shrink-0 snap-start place-items-center md:aspect-[9/16] md:w-56 rounded-3xl border border-vibes-paper/15 bg-vibes-panel p-6 text-center"><span><strong className="block font-vibes-display text-2xl text-vibes-paper">No approved creator posts yet</strong><span className="mt-3 block text-sm text-vibes-muted">A vibe appears here only after a creator posts it and review approves it. <Link to="/vibes-trial" className="mt-3 block font-bold text-vibes-pink underline">See the launch trial</Link></span></span></div>}
        </div>
        <HomeVibesCta signedIn={isAuthenticated} spotsLeft={spotsLeft} counterError={counterError} />
      </div>
      <ReelEmbedModal reel={active} open={!!active} onClose={() => setActive(null)} />
    </section>
  );
}