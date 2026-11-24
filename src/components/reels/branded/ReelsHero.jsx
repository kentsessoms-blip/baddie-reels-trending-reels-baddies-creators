import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { Image } from "@/components/ui/image";
import { reelThumbnailUrl } from "@/lib/reels";
import { REEL_CATEGORIES } from "@/components/reels/branded/reelsCategories";

// The front door of Baddie Reels. The backdrop is the poster of a real
// published reel; when nothing is published yet the hero is an abstract
// gradient and says nothing about videos, creators or counts that do not exist.
export default function ReelsHero({ featured, theme, onTheme, onWatch, accountPath }) {
  const poster = featured ? reelThumbnailUrl(featured) : null;
  const creator = featured?.creator;

  return (
    <section className="br-hero" aria-labelledby="br-hero-title">
      {poster && (
        <div className="br-hero-media" aria-hidden="true">
          <Image src={poster} alt="" className="br-hero-img" fittingType="fill" />
        </div>
      )}
      <div className="br-hero-scrim" aria-hidden="true" />
      <div className="br-hero-glow" aria-hidden="true" />

      <div className="br-hero-body">
        <p className="br-hero-eyebrow"><Sparkles size={12} aria-hidden="true" /> Baddie Reels</p>
        <h1 id="br-hero-title">Watch. Post.<br /><em>Tap In.</em></h1>
        <p className="br-hero-sub">
          Vertical video from Baddie creators on BaddieLink. Watch what they post, then put your own profile, links and AI one tap away.
        </p>

        <div className="br-hero-ctas">
          <button type="button" className="br-cta br-cta-primary" onClick={onWatch}>
            <Play size={17} aria-hidden="true" /> Watch Baddie Reels
          </button>
          <Link className="br-cta br-cta-glass" to={accountPath}>
            Create Your BaddieLink <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>

        <div className="br-cats" role="group" aria-label="Browse Baddie Reels by category">
          {REEL_CATEGORIES.map((category) => (
            <button
              key={category.id || "all"}
              type="button"
              aria-pressed={theme === category.id}
              className={theme === category.id ? "br-cat br-cat-on" : "br-cat"}
              onClick={() => onTheme(category.id)}
            >
              {category.label}
            </button>
          ))}
        </div>

        {creator?.username && (
          <p className="br-hero-featured">
            Latest reel: <Link to={`/${encodeURIComponent(creator.username)}`}>@{creator.username}</Link>
          </p>
        )}
      </div>
    </section>
  );
}