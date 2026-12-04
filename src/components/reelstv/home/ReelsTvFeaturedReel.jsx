import React from "react";
import { BadgeCheck, Film, Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { reelPlaceholderStyle, reelPlatformLabel, reelThumbnailUrl, reelViewLabel } from "@/lib/reels";

function durationLabel(seconds) {
  const total = Math.floor(Number(seconds || 0));
  if (!total) return null;
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

// The one reel the page leads with. It shows only what the record actually
// carries: the real creator, a badge only when verification was granted, the
// duration when the reel reports one (otherwise its platform) and real views.
export default function ReelsTvFeaturedReel({ reel, onOpen }) {
  if (!reel) {
    return (
      <section className="rtvh-hero" aria-live="polite">
        <div className="rtvh-empty">
          <p className="rtvh-empty-title"><Film size={14} aria-hidden="true" /> No reel to feature yet</p>
          <p className="rtvh-empty-body">
            Every reel is reviewed before it goes live, so this space stays empty until a creator's reel is
            approved. No samples, no placeholder videos.
          </p>
        </div>
      </section>
    );
  }

  const creator = reel.creator || {};
  const poster = reelThumbnailUrl(reel);
  const views = reelViewLabel(reel.view_count);
  const badge = durationLabel(reel.duration_seconds) || reelPlatformLabel(reel.platform);
  const name = creator.display_name || (creator.username ? `@${creator.username}` : "Creator");

  return (
    <section className="rtvh-hero">
      <button
        type="button"
        className="rtvh-hero-card"
        onClick={() => onOpen(reel)}
        aria-label={`Watch ${reel.title || "a reel"} by ${creator.username || "this creator"}`}
      >
        <span className="rtvh-hero-media" style={poster ? undefined : reelPlaceholderStyle(creator.theme_color, reel.platform)}>
          {poster && <Image src={poster} alt="" className="rtvh-hero-img" fittingType="fill" />}
          <span className="rtvh-hero-shade" aria-hidden="true" />
        </span>

        <span className="rtvh-hero-top">
          <span className="rtvh-hero-badge">Featured</span>
          <span className="rtvh-hero-badge rtvh-hero-badge-soft">{badge}</span>
        </span>

        <span className="rtvh-hero-play" aria-hidden="true"><Play size={20} className="fill-current" /></span>

        <span className="rtvh-hero-copy">
          <span className="rtvh-hero-title">{reel.title}</span>
          <span className="rtvh-hero-meta">
            {creator.photo_url && (
              <Image src={creator.photo_url} alt="" className="rtvh-hero-avatar" fittingType="fill" />
            )}
            <span className="rtvh-hero-name">
              {name}
              {creator.verified && <BadgeCheck size={13} aria-label="Verified creator" />}
            </span>
            {views && <span className="rtvh-dot" aria-hidden="true">·</span>}
            {views && <span className="rtvh-hero-views">{views}</span>}
          </span>
        </span>
      </button>
    </section>
  );
}