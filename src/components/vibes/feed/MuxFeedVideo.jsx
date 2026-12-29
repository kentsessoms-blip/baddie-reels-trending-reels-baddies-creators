import React, { useState } from "react";
import MuxHlsVideo from "@/components/vibes/feed/MuxHlsVideo";
import MuxPlayerEmbed from "@/components/vibes/feed/MuxPlayerEmbed";
import { canPlayHls, muxHlsUrl } from "@/lib/muxPlayback";

// The selected engine belongs to a single source, not to its feed position.
// Only an already-authorized playback id reaches this component. The fallback
// uses the same id; it never requests a new URL or changes the access policy.
export default function MuxFeedVideo(props) {
  if (!muxHlsUrl(props.playbackId)) {
    return <div className="vf-video-state" role="status"><p>This video has no valid playback source.</p></div>;
  }
  return <MuxSourcePlayer key={props.playbackId} {...props} />;
}

function MuxSourcePlayer({ playbackId, playing, onInteract, interactive = false }) {
  const [alternate, setAlternate] = useState(false);
  if (canPlayHls()) {
    if (!alternate) {
      return <MuxHlsVideo playbackId={playbackId} playing={playing} onInteract={onInteract}
        onAlternate={() => setAlternate(true)} />;
    }
  } else if (!alternate) {
    return (
      <div className="vf-video-state" role="status">
        <p>Inline video isn't supported by this browser.</p>
        <button type="button" className="vf-video-retry" onClick={() => setAlternate(true)}>Try alternate player</button>
      </div>
    );
  }

  // The alternate player has its own native controls. Do not put an overlay
  // over it waiting for a cross-origin ready handshake. Never load it while
  // an inactive feed card is off-screen.
  if (playing === false && !interactive) return null;
  return (
    <>
      <MuxPlayerEmbed playbackId={playbackId} playing={playing} onInteract={onInteract} interactive />
      <div className="vf-mux-alternate-tools">
        <button type="button" className="vf-video-retry" onClick={() => setAlternate(false)}>
          {canPlayHls() ? "Back to standard player" : "Close player"}
        </button>
        <span>If playback still fails, try another browser or device.</span>
      </div>
    </>
  );
}
