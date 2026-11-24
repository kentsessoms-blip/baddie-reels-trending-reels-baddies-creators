import React from "react";
import { Camera, Star, UserRound } from "lucide-react";

const FEATURES = [
  { icon: Camera, number: "01", title: "Record & Post straight from your phone", text: "Open your camera, review your video and post it to My Baddie Reels in one mobile-first flow." },
  { icon: UserRound, number: "02", title: "Your videos live on YOUR profile, not TikTok's", text: "Every vibe strengthens your BaddieLink identity and sits alongside your links, work and audience." },
  { icon: Star, number: "03", title: "Best vibes get the Featured feed spot", text: "Submit your strongest work for review. Approved standouts can earn premium placement in the public feed." },
];
export default function VibesFeatureGrid() {
  return (
    <section aria-labelledby="vibes-features" className="bg-vibes-panel px-5 py-16 text-vibes-paper sm:px-8 lg:py-24">
      <div className="mx-auto max-w-[1200px]"><p className="text-xs font-black uppercase tracking-[.24em] text-vibes-pink">Made for creators</p><h2 id="vibes-features" className="mt-3 max-w-2xl font-vibes-display text-4xl font-bold sm:text-5xl">Video with your name on it.</h2>
        <div className="mt-10 grid gap-4 lg:grid-cols-3">{FEATURES.map(({ icon: Icon, number, title, text }) => <article key={number} className="rounded-3xl border border-vibes-paper/10 bg-vibes-surface p-6 sm:p-8"><div className="flex items-center justify-between"><Icon className="h-6 w-6 text-vibes-pink" /><span className="text-xs font-black tracking-[.2em] text-vibes-paper/30">{number}</span></div><h3 className="mt-12 font-vibes-display text-2xl font-bold leading-tight">{title}</h3><p className="mt-4 text-sm leading-relaxed text-vibes-muted">{text}</p></article>)}</div>
      </div>
    </section>
  );
}