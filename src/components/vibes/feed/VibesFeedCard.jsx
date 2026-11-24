import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { reelCall, reelDeviceType, reelMediaState, reelPlayback, reelThumbnailUrl, reelViewerSession, reelViewLabel } from "@/lib/reels";
import MuxFeedVideo from "@/components/vibes/feed/MuxFeedVideo";
import Html5VibeVideo from "@/components/vibes/feed/Html5VibeVideo";
import VibesActionRail from "@/components/vibes/feed/VibesActionRail";
import VibesShareStrip from "@/components/vibes/feed/VibesShareStrip";

export default function VibesFeedCard({ vibe, index, active, playing, user, onAction, onSearchTag }) {
  const recorded = useRef(false);
  const creator = vibe.creator || {};
  const viewLabel = reelViewLabel(vibe.view_count);
  const renderCaption = (text) => {
    if (!text) return text;
    if (!onSearchTag) return text;
    const parts = String(text).split(/(#[a-z0-9_]{2,50})/gi);
    return parts.map((part, i) => {
      if (/^#[a-z0-9_]{2,50}$/i.test(part)) {
        return <button key={i} type="button" className="vf-hashtag" onClick={() => onSearchTag(part.slice(1).toLowerCase())}>{part}</button>;
      }
      return <span key={i}>{part}</span>;
    });
  };
  // The normalized source decides what renders: a real player, a play button
  // that opens the Watch viewer, or an honest note when there is no video.
  const playback = reelPlayback(vibe);
  const mediaState = reelMediaState(vibe);
  const thumbnail = reelThumbnailUrl(vibe) || creator.photo_url;
  const recordTap = () => {
    if (recorded.current) return;
    recorded.current = true;
    reelCall("recordReelTap", { reel_id: vibe.id, surface: "reels_feed", viewer_session: reelViewerSession(), device_type: reelDeviceType() }).catch(() => {});
  };
  const openWatch = () => { recordTap(); onAction?.("watch", vibe); };
  return <article className="vf-card" data-vibe-item data-index={index} id={`vibe-${vibe.id}`} aria-label={`Baddie Reel by ${creator.username || "creator"}`}>
    <div className="vf-card-media">
    {thumbnail && <Image src={thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" fittingType="fill" />}
    {!vibe.access && (playback.kind === "mux" && active ? <MuxFeedVideo playbackId={playback.playback_id} playing={playing} onInteract={recordTap} />
      : playback.kind === "file" && active ? <Html5VibeVideo src={playback.file_url} playing={playing} onInteract={recordTap} />
      : playback.kind === "none" ? <p className="vf-media-notice" role="status">{mediaState === "processing" ? "Video still processing" : mediaState === "failed" ? "Video couldn't be processed" : "No video attached"}</p>
      : <button type="button" className="vf-play-surface" onClick={openWatch} aria-label="Watch this vibe"><span className="vf-play-icon"><Play className="ml-1 h-8 w-8 fill-current" /></span></button>)}
    {vibe.access && <div className="absolute inset-0 z-[3] flex items-center justify-center bg-black/65 p-8 text-center"><div><p className="text-lg font-bold">{vibe.access === "vip" ? "VIP vibe" : "Followers-only vibe"}</p><p className="mt-2 text-sm text-white/70">{vibe.access === "vip" ? "Upgrade to watch this exclusive video." : "Follow this creator and sign in to watch."}</p><Link to={vibe.access === "vip" ? "/pricing" : "/login?returnTo=%2Fvibes"} className="vf-primary mt-5">{vibe.access === "vip" ? "See VIP plans" : "Sign in to follow"}</Link></div></div>}
    <div className="vf-scrim" />
    </div>
    <div className="vf-caption">
      {creator.location && <p className="mb-1 text-xs text-vibes-paper/80">{creator.location}</p>}
      {creator.username && <Link to={`/${encodeURIComponent(creator.username)}`} className="text-base font-extrabold tracking-tight">@{creator.username}</Link>}
      {(vibe.caption || vibe.title) && <p className="mt-1.5 line-clamp-2 break-words text-[13px] leading-relaxed text-vibes-paper/90">{renderCaption(vibe.caption || vibe.title)}</p>}
      {viewLabel && <p className="mt-1 text-[11px] font-semibold text-vibes-paper/70">{viewLabel}</p>}
    </div>
    <VibesShareStrip vibe={vibe} compact />
    <VibesActionRail vibe={vibe} user={user} active={active} onAction={onAction} />
  </article>;
}