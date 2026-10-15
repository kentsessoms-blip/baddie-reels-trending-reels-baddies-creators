import React from "react";
import { Link } from "react-router-dom";

export default function VibesOffer({ spotsLeft, loading, counterError }) {
  return (
    <section className="bg-vibes-surface px-5 py-16 text-vibes-paper sm:px-8 lg:py-24">
      <div className="mx-auto grid w-full min-w-0 max-w-[1100px] grid-cols-[minmax(0,1fr)] gap-8 break-words rounded-3xl border border-vibes-pink/35 bg-vibes-panel p-5 sm:gap-10 sm:p-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div><p className="text-xs font-black uppercase tracking-[.24em] text-vibes-pink">Limited launch offer</p><h2 className="mt-3 max-w-2xl font-vibes-display text-4xl font-bold leading-tight sm:text-5xl">First 1000 baddies get 1 month free</h2><p className="mt-4 max-w-xl text-vibes-muted">Try BaddieVibes free for 30 days. Keep recording, posting and pinning with Premium for $10/mo.</p><div className="mt-7 flex flex-col gap-3 sm:flex-row"><Link to="/vibes-trial" className="inline-flex min-h-12 items-center justify-center rounded-full bg-vibes-pink px-6 text-sm font-black text-vibes-surface">Claim my free month</Link><Link to="/pricing" className="inline-flex min-h-12 items-center justify-center rounded-full border border-vibes-paper/25 px-6 text-sm font-bold text-vibes-paper">See Premium</Link></div></div>
        <div className="border-l-0 border-vibes-paper/10 pt-2 lg:border-l lg:pl-10"><strong className="block font-vibes-display text-6xl text-vibes-pink">{loading || spotsLeft == null ? "—" : spotsLeft.toLocaleString()}</strong><span className="text-xs font-black uppercase tracking-[.18em] text-vibes-muted">{counterError ? "Counter unavailable" : "spots left"}</span></div>
      </div>
    </section>
  );
}