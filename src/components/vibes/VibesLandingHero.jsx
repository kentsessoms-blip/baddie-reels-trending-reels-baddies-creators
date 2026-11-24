import React from "react";
import { Link } from "react-router-dom";
import VibesPhoneMock from "@/components/vibes/VibesPhoneMock";

export default function VibesLandingHero({ vibe, onOpen }) {
  return (
    <section className="overflow-hidden bg-vibes-surface px-5 py-16 text-vibes-paper sm:px-8 lg:py-24">
      <div className="mx-auto grid max-w-[1200px] items-center gap-14 lg:grid-cols-[1.15fr_.85fr]">
        <div>
          <p className="text-xs font-black uppercase tracking-[.28em] text-vibes-pink">Baddie Reels</p>
          <h1 className="mt-5 max-w-3xl font-vibes-display text-5xl font-bold leading-[.94] tracking-tight sm:text-7xl">Your Vibe.<br />Your Page.<br /><span className="text-vibes-pink">Your World.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-vibes-muted sm:text-lg">Record, post and showcase video from the profile you own. No autoplay, no algorithm taking over your identity.</p>
          <Link to="/vibes-trial" className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-vibes-pink px-7 py-4 text-sm font-black text-vibes-surface transition hover:brightness-110">Post Your First Vibe</Link>
        </div>
        <VibesPhoneMock vibe={vibe} onOpen={onOpen} />
      </div>
    </section>
  );
}