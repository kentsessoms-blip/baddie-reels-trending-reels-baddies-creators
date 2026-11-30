import React from "react";
import { Link } from "react-router-dom";
import { Play, Sparkles } from "lucide-react";
import { Image } from "@/components/ui/image";

const HERO_IMAGE =
  "https://media.base44.com/images/public/6ab041b4a106539f0880807e/6af519080_generated_image.png";

export default function ReelsLandingHero() {
  return (
    <section className="brl-hero">
      <div className="brl-hero-media">
        <Image src={HERO_IMAGE} alt="" className="brl-hero-img" />
      </div>
      <div className="brl-hero-scrim" />
      <div className="brl-hero-body">
        <p className="brl-eyebrow">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Baddie Reels
        </p>
        <h1 className="brl-h1">Watch. Post. <em>Tap In.</em></h1>
        <p className="brl-sub">
          Short vertical reels from women creators of every background, with a profile behind every
          one of them. Watch the feed for free, post your own, and let each reel lead back to your
          BaddieLink.
        </p>
        <div className="brl-actions">
          <Link to="/reels" className="brl-btn brl-btn-primary">
            <Play className="h-4 w-4" aria-hidden="true" /> Watch Baddie Reels
          </Link>
          <Link to="/register" className="brl-btn brl-btn-glass">Create Your Profile</Link>
        </div>
      </div>
    </section>
  );
}