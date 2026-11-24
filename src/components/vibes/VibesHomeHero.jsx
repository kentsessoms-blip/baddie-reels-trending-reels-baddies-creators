import React from "react";
import { Link } from "react-router-dom";
import { Play } from "lucide-react";
import { Image } from "@/components/ui/image";

const HERO_IMAGE = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/ffaacd652_generated_image.png";

export default function VibesHomeHero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-vibes-paper/10 bg-vibes-surface px-5 py-16 text-vibes-paper sm:px-8 sm:py-24">
      <Image src={HERO_IMAGE} alt="Stylish creators in a studio" className="absolute inset-0 -z-20 h-full w-full opacity-45" fittingType="fill" focalPointX={0.65} />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-vibes-surface via-vibes-surface/90 to-vibes-surface/25" />
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-black uppercase tracking-[.28em] text-vibes-pink">The Baddie Reels Reels platform for your world</p>
        <h1 className="mt-5 max-w-3xl font-vibes-display text-5xl font-bold leading-[.9] tracking-tight sm:text-7xl lg:text-8xl">YOUR VIBE.<br /><span className="text-vibes-pink">YOUR STAGE.</span></h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-vibes-paper/75 sm:text-lg">Create, share and discover short-form video on a profile you actually own. Baddie Reels is your home for Baddie Reels Reels, originals and the culture around them.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link to="/register?returnTo=%2Fvibes" className="inline-flex min-h-12 items-center justify-center rounded-full bg-vibes-pink px-7 text-sm font-black text-vibes-surface">Join Baddie Reels</Link>
          <a href="#explore" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-vibes-paper/30 px-7 text-sm font-bold text-vibes-paper"><Play className="h-4 w-4 fill-current" />Watch Vibes</a>
        </div>
      </div>
    </section>
  );
}