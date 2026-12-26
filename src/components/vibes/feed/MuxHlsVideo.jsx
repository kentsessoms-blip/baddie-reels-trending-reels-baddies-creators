import React, { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import { Loader2, Play, RefreshCw, Volume2, VolumeX } from "lucide-react";
import { muxThumbnailUrl } from "@/lib/reels";
import { muxHlsUrl, supportsNativeHls } from "@/lib/muxPlayback";

// The player for an uploaded (Mux) BaddieVibe.
//
// The asset is HLS, and it used to be reachable only through a cross-origin
// player.mux.com iframe whose tap surface stayed disabled until a postMessage
// handshake arrived from that frame. In a phone's in-app browser that handshake
// (or the frame itself) can never arrive, which leaves a black panel, a spinner
// that never stops, a first tap that does nothing and no way to retry.
//
// Playing the asset on a real <video> in our own document removes every one of
// those dependencies: HLS natively where the browser supports it, hls.js over
// Media Source where it does not, muted + playsInline autoplay while the card is
// on screen, and a direct user-initiated tap to start whenever autoplay is
// refused. Loading, refusal and failure are all visible, never a black panel.
export default function MuxHlsVideo({ playbackId, playing, onInteract, onAlternate, className = "vf-mux-video" }) {
  const video = useRef(null);
  const hls = useRef(null);
  const [ready, setReady] = useState(false);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const src = muxHlsUrl(playbackId);

  // Attach the stream. One player at a time: the cleanup destroys the hls.js
  // instance, pauses the element and detaches the media, so scrolling to the
  // next vibe never leaves the previous one downloading or playing in the
  // background — and re-entering a vibe reinitializes it cleanly.
  useEffect(() => {
    const el = video.current;
    if (!el || !src || failed) return;
    setReady(false);
    setNeedsTap(false);
    let instance = null;
    let disposed = false;
    if (supportsNativeHls(el)) {
      el.src = src;
    } else if (Hls.isSupported()) {
      instance = new Hls({ capLevelToPlayerSize: true });
      hls.current = instance;
      // A parsed manifest is not playable media. Wait for the video element
      // to be ready instead of issuing an early, potentially rejected play().
      instance.on(Hls.Events.ERROR, (_event, data) => {
        if (disposed || !data?.fatal) return;
        // The first failure is recoverable via a deliberate retry or the
        // provider player. Cleanup below tears down this HLS instance once.
        setFailed(true);
      });
      instance.loadSource(src);
      instance.attachMedia(el);
    } else {
      setFailed(true);
    }
    return () => {
      disposed = true;
      try { el.pause(); } catch { /* element already detached */ }
      if (instance) instance.destroy();
      if (hls.current === instance) hls.current = null;
      el.removeAttribute("src");
      try { el.load(); } catch { /* nothing was loaded */ }
    };
  }, [src, attempt, failed]);

  // Muted inline autoplay while the card is on screen. Only an explicit false
  // pauses (the feed passes the card's on-screen state; the Watch viewer, where
  // the viewer asked for this one video, passes none). A refused play() is not an
  // error: it asks for the tap every mobile browser does accept.
  useEffect(() => {
    const el = video.current;
    if (!el || failed) return;
    el.muted = muted;
    if (playing === false || paused) {
      try { el.pause(); } catch { /* nothing playing */ }
      return;
    }
    if (!ready) return;
    const started = el.play();
    // Only ask for the tap once there is media to play: the early rejection on a
    // poster-only element is not a refusal, and a play button over a playing
    // video reads as "won't play".
    if (started?.catch) started.catch(() => { if (ready) setNeedsTap(true); });
  }, [playing, paused, muted, ready, src, attempt, failed]);

  // A stall must never look like a black panel that is simply not streaming: if
  // nothing becomes playable within a bounded time, show the failure and a retry.
  useEffect(() => {
    if (ready || failed) return;
    const timer = setTimeout(() => setFailed(true), 20000);
    return () => clearTimeout(timer);
  }, [ready, failed, src, attempt]);

  const interact = () => { setNeedsTap(false); onInteract?.(); };
  const start = () => {
    const el = video.current;
    setPaused(false);
    setNeedsTap(false);
    const started = el?.play();
    if (started?.catch) started.catch(() => {});
    interact();
  };
  const togglePlay = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) { start(); return; }
    el.pause();
    setPaused(true);
    interact();
  };
  const toggleMute = () => {
    const el = video.current;
    if (!el) return;
    const next = !el.muted;
    el.muted = next;
    setMuted(next);
    // Unmuting is the user gesture itself, so sound is allowed to start here.
    if (!next) el.play().catch(() => {});
    interact();
  };
  const reload = () => { setReady(false); setNeedsTap(false); setPaused(false); setFailed(false); setAttempt((n) => n + 1); };

  if (failed) {
    return (
      <div className="vf-video-state" role="status">
        <p>This video couldn&rsquo;t load.</p>
        <button type="button" className="vf-video-retry" onClick={reload}>
          <RefreshCw className="h-4 w-4" /> Retry video
        </button>
        {onAlternate && <button type="button" className="vf-video-retry" onClick={onAlternate}>Try alternate player</button>}
      </div>
    );
  }

  return (
    <>
      <video
        ref={video}
        className={className}
        poster={muxThumbnailUrl(playbackId) || undefined}
        playsInline
        muted={muted}
        loop
        preload={playing === false ? "metadata" : "auto"}
        onCanPlay={() => setReady(true)}
        onPlay={() => setNeedsTap(false)}
        onError={() => { if (video.current?.getAttribute("src")) setFailed(true); }}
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
    </>
  );
}