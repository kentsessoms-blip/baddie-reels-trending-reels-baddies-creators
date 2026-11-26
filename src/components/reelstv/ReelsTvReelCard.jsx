import React from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { reelPlaceholderStyle, reelThumbnailUrl, reelViewLabel } from "@/lib/reels";

// Below this, a view count is shown as "New" instead of a number: a reel with a
// handful of plays is never dressed up as a hit.
export const VIEW_LABEL_THRESHOLD = 25;

function durationLabel(seconds) {
  const total = Math.floor(Number(seconds || 0));
  if (!total) return null;
  const minutes = Math.floor(total / 60);
  return `${minutes}:${String(total % 60).padStart(2, "0")}`;
}

export default function ReelsTvReelCard({ reel, onOpen, showCreator = false }) {
  const creator = reel.creator || {};
  const poster = reelThumbnailUrl(reel);
  const views = Math.max(0, Number(reel.view_count || 0));
  const viewText = views < VIEW_LABEL_THRESHOLD ? "New" : reelViewLabel(views);
  // A length is only shown when the reel actually reports one.
  const length = durationLabel(reel.duration_seconds);
  const username = creator.username || "creator";

  // With an onOpen handler the card plays in place instead of navigating.
  const play = onOpen
    ? { onClick: (event) => { event.preventDefault(); onOpen(reel); } }
    : {};

  return (
    <Link
      to={`/reels?v=${encodeURIComponent(reel.id)}`}
      className="rtv-card"
      aria-label={`Watch a reel by ${username}`}
      {...play}
    >
      <div
        className="rtv-card-media"
        style={poster ? undefined : reelPlaceholderStyle(creator.theme_color, reel.platform)}
      >
        {poster && <Image src={poster} alt="" className="rtv-card-img" fittingType="fill" />}
        <span className="rtv-card-shade" aria-hidden="true" />
        <span className="rtv-card-play" aria-hidden="true"><Play size={16} className="fill-current" /></span>
        <span className="rtv-card-views">
          <Play size={9} className="fill-current" aria-hidden="true" />
          {viewText}
        </span>
        {length && <span className="rtv-card-time">{length}</span>}
      </div>

      {/* Search results name the creator, so a verified member is recognisable
          in the result list itself. Only an admin-granted badge is shown. */}
      {showCreator && (
        <span className="rtv-card-creator">
          @{username}
          {creator.verified && (
            <BadgeCheck size={12} className="rtv-card-verified" aria-label="Verified creator" />
          )}
        </span>
      )}
    </Link>
  );
}