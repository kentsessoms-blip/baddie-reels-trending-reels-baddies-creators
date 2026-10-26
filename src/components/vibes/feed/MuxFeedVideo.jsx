import React from "react";
import MuxHlsVideo from "@/components/vibes/feed/MuxHlsVideo";
import MuxPlayerEmbed from "@/components/vibes/feed/MuxPlayerEmbed";
import { canPlayHls } from "@/lib/muxPlayback";

// Plays one uploaded BaddieVibe, on whichever player this browser can actually
// run. The asset's only rendition is HLS, so it plays on a real <video> in our
// own document — natively where the browser supports HLS, through hls.js over
// Media Source where it does not (Android Chrome and in-app tabs). Only a
// browser that can do neither falls back to the Mux player iframe.
export default function MuxFeedVideo({ playbackId, playing, onInteract, interactive = false }) {
  if (canPlayHls()) {
    return <MuxHlsVideo playbackId={playbackId} playing={playing} onInteract={onInteract} />;
  }
  return <MuxPlayerEmbed playbackId={playbackId} playing={playing} onInteract={onInteract} interactive={interactive} />;
}