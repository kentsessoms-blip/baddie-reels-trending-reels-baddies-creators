import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { Lock, MapPin, Play, Sparkles } from "lucide-react";
import { Image } from "@/components/ui/image";
import { reelCall, reelDeviceType, reelMediaState, reelPlayback, reelThumbnailUrl, reelViewerSession, reelViewLabel } from "@/lib/reels";
import MuxFeedVideo from "@/components/vibes/feed/MuxFeedVideo";
import Html5VibeVideo from "@/components/vibes/feed/Html5VibeVideo";
import ReelsRail from "@/components/reels/branded/ReelsRail";
import ReelsVerifiedBadge from "@/components/reels/branded/ReelsVerifiedBadge";
import { categoryLabel } from "@/components/reels/branded/reelsCategories";

const AUDIENCE_LABEL = { public: "Public", followers: "Followers only", vip: "VIP only" };

export default function ReelsFeedItem({ vibe, index, active, user, onAction, onSearchTag }) {
  const recorded = useRef(false);
  const creator = vibe.creator || {};
  const playback = reelPlayback(vibe);
  const mediaState = reelMediaState(vibe);
  const poster = reelThumbnailUrl(vibe) || creator.photo_url;
  const viewLabel = reelViewLabel(vibe.view_count);
  const profilePath = creator.username ? `/profile/${encodeURIComponent(creator.username)}?tab=reels` : null;
  const linksPath = creator.username ? `/profile/${encodeURIComponent(creator.username)}?tab=links` : null;
  const caption = vibe.caption || vibe.title || "";

  const recordTap = () => {
    if (recorded.current) return;
    recorded.current = true;
    reelCall("recordReelTap", {
      reel_id: vibe.id,
      surface: "reels_feed",
      viewer_session: reelViewerSession(),
      device_type: reelDeviceType(),
    }).catch(() => {});
  };

  const openWatch = () => {
    recordTap();
    onAction?.("watch", vibe);
  };

  const renderCaption = (text) => {
    if (!text) return null;
    if (!onSearchTag) return text;
    return String(text).split(/(#[a-z0-9_]{2,50})/gi).map((part, position) => (
      /^#[a-z0-9_]{2,50}$/i.test(part)
        ? <button key={position} type="button" className="br-tag" onClick={() => onSearchTag(part.slice(1).toLowerCase())}>{part}</button>
        : <span key={position}>{part}</span>
    ));
  };

  return (
    <article className="br-card" data-br-item data-index={index} id={`reel-${vibe.id}`} aria-label={`Baddie Reel by ${creator.username || "a creator"}`}>
      <div className="br-media">
        {poster && <Image src={poster} alt="" className="br-poster" fittingType="fill" />}

        {!vibe.access && (
          playback.kind === "mux" && active
            ? <MuxFeedVideo playbackId={playback.playback_id} playing={active} onInteract={recordTap} />
            : playback.kind === "file" && active
              ? <Html5VibeVideo src={playback.file_url} playing={active} onInteract={recordTap} />
              : playback.kind === "embed"
                ? (
                  <button type="button" className="br-play-surface" onClick={openWatch} aria-label="Play this Baddie Reel">
                    <span className="br-play-icon"><Play size={26} className="ml-1 fill-current" aria-hidden="true" /></span>
                  </button>
                )
                : playback.kind === "none"
                  ? (
                    <p className="br-media-notice" role="status">
                      {mediaState === "processing" ? "Video still processing" : mediaState === "failed" ? "Video couldn't be processed" : "No video attached"}
                    </p>
                  )
                  : null
        )}

        {vibe.access && (
          <div className="br-locked">
            <div>
              <Lock size={22} aria-hidden="true" />
              <h3>{AUDIENCE_LABEL[vibe.access] || "Restricted reel"}</h3>
              <p>
                {vibe.access === "vip"
                  ? "This reel is for VIP members. Upgrade to watch it."
                  : "This reel is for the creator's followers. Follow them and sign in to watch."}
              </p>
              <Link to={vibe.access === "vip" ? "/pricing" : `/login?returnTo=${encodeURIComponent("/reels")}`} className="br-locked-cta">
                {vibe.access === "vip" ? "See plans" : "Sign in to follow"}
              </Link>
            </div>
          </div>
        )}

        <div className="br-scrim" />
      </div>

      <div className="br-meta">
        <div className="br-creator">
          {profilePath
            ? <Link to={profilePath} className="br-handle">@{creator.username}</Link>
            : <span className="br-handle">Baddie creator</span>}
          <ReelsVerifiedBadge verified={creator.verified} />
          {creator.location && (
            <span className="br-loc"><MapPin size={11} aria-hidden="true" />{creator.location}</span>
          )}
        </div>

        <div className="br-badges">
          <span className={vibe.audience && vibe.audience !== "public" ? "br-pill br-pill-lock" : "br-pill"}>
            {AUDIENCE_LABEL[vibe.audience] || "Public"}
          </span>
          {categoryLabel(vibe.theme) && <span className="br-pill">{categoryLabel(vibe.theme)}</span>}
          {vibe.pinned && <span className="br-pill"><Sparkles size={10} aria-hidden="true" /> Featured</span>}
        </div>

        {caption && <p className="br-caption">{renderCaption(caption)}</p>}
        {viewLabel && <p className="br-views">{viewLabel}</p>}

        {profilePath && (
          <div className="br-links">
            <Link to={linksPath} className="br-link">Visit creator links</Link>
            <button type="button" className="br-link" onClick={() => onAction("more", vibe)}>Creator &amp; reel options</button>
          </div>
        )}
      </div>

      <ReelsRail vibe={vibe} user={user} active={active} onAction={onAction} />
    </article>
  );
}