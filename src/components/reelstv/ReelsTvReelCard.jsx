import React from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { reelPlaceholderStyle, reelThumbnailUrl, reelViewLabel } from "@/lib/reels";

// A view count below this is shown as "New" rather than as a number, so a reel
// with a handful of plays is never dressed up as a hit.
export const VIEW_LABEL_THRESHOLD = 25;

export default function ReelsTvReelCard({ reel }) {
  const creator = reel.creator || {};
  const poster = reelThumbnailUrl(reel);
  const views = Math.max(0, Number(reel.view_count || 0));
  const viewText = views < VIEW_LABEL_THRESHOLD ? "New" : reelViewLabel(views);
  const caption = reel.caption || reel.title || "";
  const username = creator.username || "creator";

  return (
    <article className="rtv-card">
      <Link
        to={`/reels?v=${encodeURIComponent(reel.id)}`}
        className="rtv-card-link"
        aria-label={`Watch a reel by ${username}`}
      >
        <div
          className="rtv-card-media"
          style={poster ? undefined : reelPlaceholderStyle(creator.theme_color, reel.platform)}
        >
          {poster && <Image src={poster} alt="" className="rtv-card-img" fittingType="fill" />}
          <span className="rtv-card-shade" aria-hidden="true" />
          <span className="rtv-card-play" aria-hidden="true"><Play size={15} className="fill-current" /></span>
          <span className="rtv-card-views">{viewText}</span>
        </div>
        <div className="rtv-card-meta">
          <span className="rtv-card-user">
            @{username}
            {creator.verified && <BadgeCheck size={13} aria-label="Verified creator" />}
          </span>
          {caption && <span className="rtv-card-caption">{caption}</span>}
        </div>
      </Link>
    </article>
  );
}