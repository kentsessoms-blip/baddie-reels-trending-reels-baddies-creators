import React from "react";
import { Loader2, Play, Volume2, VolumeX } from "lucide-react";
import useMuxFeedPlayer from "@/components/vibes/feed/useMuxFeedPlayer";

// The Mux player iframe, kept for a browser that can play HLS neither natively
// nor through hls.js (no Media Source). On a browser that can, MuxFeedVideo uses
// the in-document player instead, so this frame — and the postMessage handshake
// its controls depend on — is no longer the only way to start a video.
export default function MuxPlayerEmbed({ playbackId, playing, onInteract, interactive = false }) {
  const player = useMuxFeedPlayer(playing);
  const params = new URLSearchParams({ autoplay: "muted", muted: "true", loop: "true", playsinline: "true", controls: "true", "accent-color": "#ff3366", "metadata-video-title": "Baddie Reels" });
  const tap = () => { player.tap(); onInteract(); };

  if (interactive) {
    return <div className="absolute inset-0">
      <iframe src={`https://player.mux.com/${encodeURIComponent(playbackId)}?${params}`} title="Baddie Reels video" className="vf-mux-frame vf-mux-frame-interactive" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
    </div>;
  }

  return <div className="absolute inset-0">
    <iframe ref={player.frame} src={`https://player.mux.com/${encodeURIComponent(playbackId)}?${params}`} title="Baddie Reels video" className="vf-mux-frame" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" onLoad={player.loaded} tabIndex={-1} />
    <button type="button" className="vf-play-surface" onClick={tap} disabled={!player.ready} aria-label={player.muted ? "Turn sound on" : player.paused ? "Play vibe" : "Pause vibe"}>
      {!player.ready ? <Loader2 className="h-7 w-7 animate-spin" /> : player.paused ? <span className="vf-play-icon"><Play className="ml-1 h-8 w-8 fill-current" /></span> : null}
    </button>
    <button type="button" className="vf-sound" onClick={() => { player.toggleMute(); onInteract(); }} disabled={!player.ready} aria-label={player.muted ? "Turn sound on" : "Mute video"}>
      {player.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
    </button>
  </div>;
}