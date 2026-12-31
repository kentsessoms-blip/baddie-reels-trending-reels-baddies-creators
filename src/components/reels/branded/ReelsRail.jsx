import React from "react";
import { Link } from "react-router-dom";
import { Bookmark, Check, Heart, Loader2, MessageCircle, MoreHorizontal, Plus, Share2, UserRound } from "lucide-react";
import { Image } from "@/components/ui/image";
import useVibeFollow from "@/components/vibes/feed/useVibeFollow";
import useVibeSave from "@/components/vibes/feed/useVibeSave";
import useVibeLike from "@/components/vibes/feed/useVibeLike";

// Counts come from the server (or from the engagement call once it lands).
// When there is no real number, no number is rendered.
const compact = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return null;
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(number);
};

export default function ReelsRail({ vibe, user, active, onAction }) {
  const creator = vibe.creator || {};
  const follow = useVibeFollow(creator.profile_id, user, active, creator.username ? `/profile/${encodeURIComponent(creator.username)}?follow=${encodeURIComponent(creator.profile_id || '')}` : `/reels?v=${encodeURIComponent(vibe.id)}`);
  const save = useVibeSave(vibe.id, user, active);
  const like = useVibeLike(vibe.id, user, active);
  const profilePath = creator.username ? `/${encodeURIComponent(creator.username)}` : null;
  const likeLabel = compact(like.count);
  const saveLabel = compact(save.count);

  return (
    <aside className="br-rail" aria-label="Reel actions">
      <div className="br-avatar-wrap">
        {profilePath ? (
          <Link to={profilePath} className="br-avatar" aria-label={`Visit @${creator.username}`}>
            {creator.photo_url
              ? <Image src={creator.photo_url} alt="" className="h-full w-full" fittingType="fill" />
              : <UserRound size={20} aria-hidden="true" />}
          </Link>
        ) : (
          <span className="br-avatar"><UserRound size={20} aria-hidden="true" /></span>
        )}
        {creator.profile_id && (
          <button
            type="button"
            onClick={follow.follow}
            disabled={follow.busy}
            aria-pressed={follow.following}
            aria-label={follow.following ? "Unfollow creator" : "Follow creator"}
            className="br-follow"
          >
            {follow.busy ? <Loader2 size={11} className="animate-spin" aria-hidden="true" />
              : follow.following ? <Check size={12} aria-hidden="true" />
                : <Plus size={12} aria-hidden="true" />}
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={like.toggle}
        disabled={like.busy}
        aria-pressed={like.liked}
        aria-label={like.liked ? "Unlike reel" : "Like reel"}
        className={like.liked ? "br-rail-btn br-rail-on" : "br-rail-btn"}
      >
        <Heart size={22} className={like.liked ? "fill-current" : ""} aria-hidden="true" />
        {likeLabel && <span>{likeLabel}</span>}
      </button>

      <button type="button" onClick={() => onAction("comments", vibe)} className="br-rail-btn" aria-label="Comments">
        <MessageCircle size={22} aria-hidden="true" />
        <span>Comments</span>
      </button>

      <button
        type="button"
        onClick={save.toggle}
        disabled={save.busy}
        aria-pressed={save.saved}
        aria-label={save.saved ? "Unsave reel" : "Save reel"}
        className={save.saved ? "br-rail-btn br-rail-on" : "br-rail-btn"}
      >
        <Bookmark size={22} className={save.saved ? "fill-current" : ""} aria-hidden="true" />
        {saveLabel && <span>{saveLabel}</span>}
      </button>

      <button type="button" onClick={() => onAction("share", vibe)} className="br-rail-btn" aria-label="Share reel">
        <Share2 size={21} aria-hidden="true" />
        <span>Share</span>
      </button>

      <button type="button" onClick={() => onAction("more", vibe)} className="br-rail-btn" aria-label="More options for this reel" aria-haspopup="dialog">
        <MoreHorizontal size={21} aria-hidden="true" />
        <span>More</span>
      </button>
    </aside>
  );
}