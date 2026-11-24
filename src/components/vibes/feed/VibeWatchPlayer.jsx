import React, { useEffect, useRef, useState } from "react";
import { ExternalLink, Loader2, RefreshCw, VideoOff } from "lucide-react";
import MuxFeedVideo from "@/components/vibes/feed/MuxFeedVideo";
import VibeEmbedFrame from "@/components/vibes/feed/VibeEmbedFrame";
import { reelMediaState, reelPlatformLabel, reelPlayback, reelThumbnailUrl } from "@/lib/reels";

// The Watch viewer.
//
// Plays the selected vibe with a real player: the Mux player for an uploaded
// video, the browser's own player for a direct video file, and the platform
// embed for an approved external reel (with a clearly labelled link out). An
// entry with no playable source shows the truth about its saved state instead of
// a player or a claim that it is ready.
export default function VibeWatchPlayer({ vibe, onInteract }) {
  const playback = reelPlayback(vibe);
  const mediaState = reelMediaState(vibe);
  const file = useRef(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // The frame takes the shape the stored source actually has. A bare provider
  // player (TikTok, YouTube, Facebook's video plugin, a phone upload) gets the
  // media's own shape — vertical for a clip, landscape for a widescreen video. A
  // provider that embeds a whole post, its media plus its own header, caption and
  // action row, gets a card frame with that chrome reserved below the media, so
  // the provider's own card is never forced to scroll inside the iframe.
  // Widths come from the room the screen can give the player (see
  // .vf-watch-frame-* in VibesFeed.css): never below the provider's own minimum
  // embed width, and never a clamped box that squeezes the provider's controls
  // out of the video area.
  const instagramPost = /\/p\/|\/tv\//i.test(String(playback.external_url || ""));
  const cardFrame =
    playback.platform === "instagram" ? (instagramPost ? "instagram-square" : "instagram")
    : playback.platform === "x" ? "x"
    : null;
  const frameClass = (cardFrame
    ? `vf-watch-frame vf-watch-frame-card vf-watch-frame-${cardFrame}`
    : `vf-watch-frame vf-watch-frame-${playback.orientation === "landscape" ? "landscape" : "portrait"}`)
    + (playback.platform === "tiktok" ? " vf-watch-frame-tiktok" : "") + " vf-compact-mobile-frame";

  // Browser playback: start muted (autoplay rules) and never treat a refused
  // play() as an error. The cleanup pauses the element, so closing the sheet
  // stops playback. `attempt` re-mounts the source for a retry.
  useEffect(() => {
    const el = file.current;
    if (!el) return;
    el.muted = true;
    const started = el.play();
    if (started?.catch) started.catch(() => {});
    return () => { try { el.pause(); } catch { /* element already unmounted */ } };
  }, [playback.file_url, attempt]);

  const reload = () => { setFailed(false); setAttempt((n) => n + 1); };
  const reloadButton = (
    <div className="vf-watch-actions">
      <button type="button" className="vf-watch-btn" onClick={reload}>
        <RefreshCw className="h-4 w-4" /> Reload video
      </button>
    </div>
  );

  if (playback.kind === "mux") {
    return (
      <>
        <div className={frameClass}>
          <MuxFeedVideo
            key={`mux-${playback.playback_id}-${attempt}`}
            playbackId={playback.playback_id}
            playing
            interactive
            onInteract={onInteract || (() => {})}
          />
        </div>
        <p className="vf-watch-note">Baddie Reels upload · tap the speaker to hear it</p>
        {reloadButton}
      </>
    );
  }

  if (playback.kind === "file") {
    if (failed) {
      return <WatchState busy={false} title="This video couldn't load" body="The file didn't load in this browser. Try again, or open it on the creator's profile." action={reloadButton} />;
    }
    return (
      <>
        <div className={frameClass}>
          <video
            key={`file-${playback.file_url}-${attempt}`}
            ref={file}
            src={playback.file_url}
            className="vf-watch-video"
            poster={reelThumbnailUrl(vibe) || undefined}
            controls
            playsInline
            loop
            muted
            preload="metadata"
            onError={() => setFailed(true)}
          />
        </div>
        {reloadButton}
      </>
    );
  }

  if (playback.kind === "embed") {
    const label = reelPlatformLabel(playback.platform);
    return (
      <>
        <VibeEmbedFrame className={frameClass} cardFrame={cardFrame}>
          <iframe
            key={`embed-${playback.embed_url}-${attempt}`}
            src={playback.embed_url}
            className="vf-watch-embed"
            title={vibe?.title || "Vibe"}
            loading="lazy"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </VibeEmbedFrame>
        <p className="vf-watch-note">
          Playing from {label}. If the player doesn't load here, open it on {label}.
        </p>
        <div className="vf-watch-actions">
          {playback.external_url && (
            <a className="vf-watch-btn vf-watch-btn-primary" href={playback.external_url} target="_blank" rel="noreferrer" onClick={onInteract}>
              Open on {label}
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          <button type="button" className="vf-watch-btn" onClick={reload}>
            <RefreshCw className="h-4 w-4" /> Reload video
          </button>
        </div>
      </>
    );
  }

  // No playable source. Say exactly which state the saved item is in — nothing
  // here claims a video is ready when there is no video to play.
  if (mediaState === "processing") {
    return <WatchState busy title="This video is still processing" body="It will play here as soon as the video provider finishes it. Nothing has been lost — check back in a moment." action={reloadButton} />;
  }
  if (mediaState === "failed") {
    return <WatchState busy={false} title="This video couldn't be processed" body="The upload failed at the video provider, so it cannot play. The item is still saved to the creator's vibes." action={reloadButton} />;
  }
  return <WatchState busy={false} title="No video on this item" body="This entry has no video attached to it, so there is nothing to play." action={null} />;
}

function WatchState({ busy, title, body, action }) {
  return (
    <>
      <div className="vf-watch-state" role="status">
        {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : <VideoOff className="h-6 w-6" />}
        <p className="text-sm font-bold text-vibes-paper">{title}</p>
        <p className="max-w-[280px] text-xs leading-relaxed text-vibes-paper/70">{body}</p>
      </div>
      {action}
    </>
  );
}