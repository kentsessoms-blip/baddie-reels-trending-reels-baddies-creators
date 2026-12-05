import React from "react";
import { Link } from "react-router-dom";
import { BaddieMenuTrigger } from "@/components/reelstv/shell/BaddieMenuContext";

export default function VibesLandingNav() {
  return (
    <header className="border-b border-vibes-paper/10 bg-vibes-surface">
      <nav className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-4" aria-label="Baddie Reels">
        <Link to="/" className="font-vibes-display text-xl font-bold text-vibes-paper">BaddieLink</Link>
        <div className="flex items-center gap-3">
          <Link to="/vibes-trial" className="inline-flex min-h-11 items-center rounded-full bg-vibes-pink px-5 text-xs font-black text-vibes-surface">Post your vibe</Link>
          <BaddieMenuTrigger className="mn-trigger" />
        </div>
      </nav>
    </header>
  );
}