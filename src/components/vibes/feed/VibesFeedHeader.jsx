import React from "react";

export default function VibesFeedHeader({ tab, onTab }) {
  return <header className="vf-header">
    <h1 className="font-vibes-display text-2xl font-bold tracking-tight">Baddie Reels<span className="text-vibes-pink">.</span></h1>
    <div className="mt-3 flex items-center justify-center gap-4 text-[13px]" role="tablist" aria-label="Baddie Reels feeds">
      <button type="button" role="tab" id="vibes-newest-tab" aria-selected={tab === "newest"} aria-controls="vibes-feed" onClick={() => onTab("newest")} className={tab === "newest" ? "vf-tab vf-tab-active" : "vf-tab"}>Newest</button>
      <span aria-hidden="true" className="text-vibes-paper/30">|</span>
      <button type="button" role="tab" id="vibes-trending-tab" aria-selected={tab === "trending"} aria-controls="vibes-feed" onClick={() => onTab("trending")} className={tab === "trending" ? "vf-tab vf-tab-active" : "vf-tab"}>Trending</button>
    </div>
  </header>;
}