import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { Lock, Play, Sparkles } from "lucide-react";
import { Image } from "@/components/ui/image";
import { muxThumbnailUrl, reelCall, reelDeviceType, reelMediaState, reelThumbnailUrl, reelViewLabel, reelViewerSession } from "@/lib/reels";

// One square tile of the Posts grid. A tile is either a real play — the same tap
// the Videos feed records — or, when the server marked this vibe as gated for
// this viewer (playback cleared), a stated audience gate that links to the
// existing unlock destination. It never opens a player that has no source.
export default function VibesPostTile({ vibe, user, onWatch }) {
  const recorded = useRef(false);
  const creator = vibe.creator || {};
  const title = vibe.title || "BaddieVibe";
  const thumbnail = reelThumbnailUrl(vibe)
    || (vibe.playback?.kind === "mux" ? muxThumbnailUrl(vibe.playback.playback_id) : null)
    || creator.photo_url;

  if (vibe.access) {
    const vip = vibe.access === "vip";
    const to = vip ? "/pricing" : (user && creator.username ? `/${encodeURIComponent(creator.username)}` : "/login?returnTo=%2Fvibes");
    return <Link
      to={to}
      className="vp-post-tile vp-post-tile-gated"
      aria-label={`${vip ? "VIP-only" : "Followers-only"} vibe${creator.username ? ` by @${creator.username}` : ""}. ${vip ? "See VIP plans" : "Follow this creator to watch"}`}
    >
      {thumbnail && <Image src={thumbnail} alt="" className="h-full w-full object-cover" fittingType="fill" />}
      <span className="vp-post-badge" aria-hidden="true">{vip ? <Sparkles /> : <Lock />}</span>
      <span className="vp-post-gate">{vip ? "VIP only" : "Followers only"}</span>
    </Link>;
  }

  const recordTap = () => {
    if (recorded.current) return;
    recorded.current = true;
    reelCall("recordReelTap", { reel_id: vibe.id, surface: "reels_feed", viewer_session: reelViewerSession(), device_type: reelDeviceType() }).catch(() => {});
  };
  const views = reelViewLabel(vibe.view_count);

  return <button
    type="button"
    className="vp-post-tile"
    onClick={() => { recordTap(); onWatch(vibe); }}
    aria-label={`Play ${title}${creator.username ? ` by @${creator.username}` : ""}`}
  >
    {thumbnail
      ? <Image src={thumbnail} alt="" className="h-full w-full object-cover" fittingType="fill" />
      /* No poster yet: say why instead of showing a bare initial that reads as artwork. */
      : <span className="vp-post-fallback">
        <span className="vp-post-initial" aria-hidden="true">{(creator.username || title).charAt(0).toUpperCase()}</span>
        <span className="vp-post-state">{reelMediaState(vibe) === "processing" ? "Processing" : "Preview unavailable"}</span>
      </span>}
    <span className="vp-post-badge" aria-hidden="true"><Play className="h-3.5 w-3.5 fill-current" /></span>
    {views && <span className="vp-post-views">{views}</span>}
  </button>;
}