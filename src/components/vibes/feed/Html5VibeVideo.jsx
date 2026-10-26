import React, { useEffect, useRef, useState } from "react";
import { Loader2, Play, RefreshCw, Volume2, VolumeX } from "lucide-react";

// Player for a native vibe that carries a direct video URL but no Mux playback
// id (uploaded clips and curated example reels).
//
// This is the path the public /vibes feed uses for those entries, so on a phone
// it has to behave like the Mux player: muted inline autoplay while the card is
// on screen, a real tap that starts playback whenever autoplay is refused, and a
// visible loading / failure state with a retry — never a still frame with no
// explanation and nothing to press.
export default function Html5VibeVideo({ src, playing, onInteract }) {
  const video = useRef(null);
  const [muted, setMuted] = useState(true);
  const [ready, setReady] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setReady(false);
    setNeedsTap(false);
    setFailed(false);
  }, [src, attempt]);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    el.muted = muted;
    if (playing === false) {
      try { el.pause(); } catch { /* nothing playing */ }
      return;
    }
    // Coming back on screen starts the clip from the top, as before.
    if (el.paused && el.currentTime > 0) { try { el.currentTime = 0; } catch { /* not seekable yet */ } }
    const started = el.play();
    // A refused play() is not an error: it asks for the tap every mobile browser
    // does accept. Only ask once there is something to play.
    if (started?.catch) started.catch(() => setNeedsTap(true));
  }, [playing, muted, ready, src, attempt]);

  const interact = () => { setNeedsTap(false); onInteract?.(); };
  const start = () => {
    const el = video.current;
    setNeedsTap(false);
    const started = el?.play();
    if (started?.catch) started.catch(() => {});
    interact();
  };
  const togglePlay = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) { start(); return; }
    try { el.pause(); } catch { /* already stopped */ }
    interact();
  };
  const toggleMute = () => {
    const el = video.current;
    if (!el) return;
    const next = !el.muted;
    el.muted = next;
    setMuted(next);
    if (!next) el.play().catch(() => {});
    interact();
  };
  const reload = () => { setFailed(false); setAttempt((n) => n + 1); };

  if (failed) {
    return (
      <div className="vf-video-state" role="status">
        <p>This video couldn&rsquo;t load.</p>
        <button type="button" className="vf-video-retry" onClick={reload}>
          <RefreshCw className="h-4 w-4" /> Retry video
        </button>
      </div>
    );
  }

  return (
    <div className="absolute inset-0">
      <video
        key={`v${attempt}`}
        ref={video}
        src={src}
        className="vf-html-video"
        muted={muted}
        loop
        playsInline
        preload="metadata"
        onLoadedMetadata={() => setReady(true)}
        onCanPlay={() => setReady(true)}
        onPlay={() => setNeedsTap(false)}
        onError={() => setFailed(true)}
        onClick={togglePlay}
      />
      {!ready && (
        <div className="vf-video-state" role="status">
          <Loader2 className="h-6 w-6 animate-spin" />
          <p>Loading video…</p>
        </div>
      )}
      {needsTap && ready && (
        <button type="button" className="vf-play-surface" onClick={start} aria-label="Play vibe">
          <span className="vf-play-icon"><Play className="ml-1 h-8 w-8 fill-current" /></span>
        </button>
      )}
      <button type="button" className="vf-sound" onClick={toggleMute} disabled={!ready} aria-label={muted ? "Turn sound on" : "Mute video"}>
        {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>
    </div>
  );
}