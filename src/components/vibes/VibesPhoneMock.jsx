import React from "react";
import PublicVibeCard from "@/components/vibes/PublicVibeCard";

export default function VibesPhoneMock({ vibe, onOpen }) {
  return (
    <div className="mx-auto w-full max-w-[310px] rounded-[2.75rem] border-[7px] border-vibes-paper/20 bg-vibes-surface p-3 shadow-2xl">
      <div className="mx-auto mb-3 h-1.5 w-20 rounded-full bg-vibes-paper/15" />
      {vibe ? <PublicVibeCard vibe={vibe} onOpen={onOpen} className="w-full" /> : (
        <div className="relative aspect-[9/16] overflow-hidden rounded-3xl bg-gradient-to-b from-vibes-panel to-vibes-surface">
          <div className="absolute inset-x-6 top-16 border-l border-vibes-pink pl-4"><p className="text-xs font-black uppercase tracking-[.22em] text-vibes-pink">Baddie Reels</p><p className="mt-2 font-vibes-display text-3xl font-bold text-vibes-paper">Own the moment.</p></div>
          <div className="absolute inset-x-5 bottom-5 flex items-center gap-3"><span className="h-10 w-10 rounded-full bg-vibes-pink" /><span><strong className="block text-sm text-vibes-paper">@yourname</strong><span className="text-xs text-vibes-muted">Your profile. Your video.</span></span></div>
        </div>
      )}
      <div className="mx-auto mt-3 h-1 w-24 rounded-full bg-vibes-paper/20" />
    </div>
  );
}