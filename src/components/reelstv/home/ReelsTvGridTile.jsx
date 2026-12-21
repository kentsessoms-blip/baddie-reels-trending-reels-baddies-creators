import React from "react";
import { Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { reelPlaceholderStyle, reelThumbnailUrl } from "@/lib/reels";

function compactViews(value) {
  const views = Number(value);
  if (!Number.isFinite(views) || views <= 0) return null;
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(views);
}

// One portrait tile in the discovery grid. The count is the reel's real play
// count; a reel nobody has played yet shows no number at all.
export default function ReelsTvGridTile({ reel, onOpen, eager = false }) {
  const creator = reel.creator || {};
  const poster = reelThumbnailUrl(reel);
  const views = compactViews(reel.view_count);
  const duration = Math.floor(Number(reel.duration_seconds || 0));
  const title = reel.title || reel.caption || "Watch reel";
  const name = creator.display_name || (creator.username ? `@${creator.username}` : "");

  return (
    <button
      type="button"
      className="rtvh-tile"
      onClick={() => onOpen(reel)}
      aria-label={`Watch ${String(title).slice(0, 80)}${name ? ` by ${name}` : ""}`}
    >
      <span className="rtvh-tile-media" style={poster ? undefined : reelPlaceholderStyle(creator.theme_color, reel.platform)}>
        {poster && (
          <Image
            src={poster}
            alt=""
            className="rtvh-tile-img"
            fittingType="fill"
            loading={eager ? "eager" : "lazy"}
          />
        )}
        <span className="rtvh-tile-shade" aria-hidden="true" />
        <span className="rtvh-tile-play" aria-hidden="true"><Play size={11} className="fill-current" /></span>
        {views && (
          <span className="rtvh-tile-views">
            <Play size={10} className="fill-current" aria-hidden="true" /> {views} views
          </span>
        )}
        <span className="rtvh-tile-caption">
          <strong>{title}</strong>
          {name && <small>{name}</small>}
        </span>
        {duration > 0 && (
          <span className="rtvh-tile-time">
            {Math.floor(duration / 60)}:{String(duration % 60).padStart(2, "0")}
          </span>
        )}
      </span>
    </button>
  );
}
