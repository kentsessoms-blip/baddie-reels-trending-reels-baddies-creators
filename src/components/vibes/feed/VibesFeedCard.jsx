import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { reelCall, reelDeviceType, reelIsNative, reelThumbnailUrl, reelViewerSession } from "@/lib/reels";
import MuxFeedVideo from "@/components/vibes/feed/MuxFeedVideo";
import Html5VibeVideo from "@/components/vibes/feed/Html5VibeVideo";
import VibesActionRail from "@/components/vibes/feed/VibesActionRail";

export default function VibesFeedCard({ vibe, index, active, playing, user, onAction }) {
  const recorded = useRef(false);
  const creator = vibe.creator || {};
  const native = reelIsNative(vibe);
  const playbackId = vibe.mux_playback_id || vibe.playback_id;
  const thumbnail = reelThumbnailUrl(vibe) || creator.photo_url;
  const recordTap = () => {
    if (recorded.current) return;
    recorded.current = true;
    reelCall("recordReelTap", { reel_id: vibe.id, surface: "reels_feed", viewer_session: reelViewerSession(), device_type: reelDeviceType() }).catch(() => {});
  };
  const openSource = () => { if (vibe.url) { window.open(vibe.url, "_blank", "noopener,noreferrer"); recordTap(); } };
  return <article className="vf-card" data-vibe-item data-index={index} id={`vibe-${vibe.id}`} aria-label={`BaddieVibe by ${creator.username || "creator"}`}>
    {thumbnail && <Image src={thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" fittingType="fill" />}
    {native && playbackId && active ? <MuxFeedVideo playbackId={playbackId} playing={playing} onInteract={recordTap} />
      : native && !playbackId && vibe.url ? <Html5VibeVideo src={vibe.url} playing={playing} onInteract={recordTap} />
      : !native && <button type="button" className="vf-play-surface" onClick={openSource} disabled={!vibe.url} aria-label="Play vibe on source platform"><span className="vf-play-icon"><Play className="ml-1 h-8 w-8 fill-current" /></span></button>}
    {vibe.is_example && <span className="vf-example-badge">Example</span>}
    <div className="vf-scrim" />
    <div className="vf-caption">
      {creator.username && <Link to={`/${encodeURIComponent(creator.username)}`} className="text-base font-extrabold tracking-tight">@{creator.username}</Link>}
      <p className="mt-2 line-clamp-3 break-words text-[13px] leading-relaxed text-vibes-paper/90">{vibe.caption || vibe.title}</p>
      {creator.username && <Link to={`/${encodeURIComponent(creator.username)}`} className="vf-profile-pill">Visit profile<ArrowUpRight className="h-3.5 w-3.5" /></Link>}
    </div>
    <VibesActionRail vibe={vibe} user={user} active={active} onAction={onAction} />
  </article>;
}