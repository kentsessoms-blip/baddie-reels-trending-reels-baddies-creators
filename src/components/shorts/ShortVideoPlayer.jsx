import React, { useCallback, useEffect, useRef, useState } from "react";
import { Image } from "@/components/ui/image";
import { Volume2, VolumeX, Play, Loader2 } from "lucide-react";
import { shortsCall, deviceType } from "@/lib/shorts";

// Signed-URL playback with explicit pause semantics.
// - Short-lived tokens are cached per Short and refreshed before expiry.
// - Only the active card (+1 neighbour) mounts a video, so scrolling cancels the
//   previous download instead of leaving it running.
// - Playback pauses on background/tab-hidden, on off-screen, and on pause intent.
// - View events are deduplicated by the backend; this only reports thresholds.

const tokenCache = new Map();

async function getPlayback(shortId) {
  const cached = tokenCache.get(shortId);
  if (cached && new Date(cached.expires_at).getTime() - Date.now() > 120000) return cached;
  const data = await shortsCall("getShortPlaybackToken", { short_id: shortId });
  if (data?.state !== "playable") return { state: data?.state, message: data?.message, missing_secrets: data?.missing_secrets };
  tokenCache.set(shortId, data.playback);
  return data.playback;
}

export default function ShortVideoPlayer({
  short,
  shouldLoad,
  shouldPlay,
  muted,
  onToggleSound,
  onEvents,
  onStateNote,
}) {
  const videoRef = useRef(null);
  const [playback, setPlayback] = useState(() => tokenCache.get(short.id) || null);
  const [note, setNote] = useState(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const firedRef = useRef(new Set());
  const queueRef = useRef([]);
  const flushRef = useRef(null);

  const report = useCallback(
    (type) => {
      if (firedRef.current.has(type)) return;
      firedRef.current.add(type);
      queueRef.current.push({ type });
      if (flushRef.current) clearTimeout(flushRef.current);
      flushRef.current = setTimeout(() => {
        const events = queueRef.current.slice(0, 6);
        queueRef.current = [];
        if (events.length) onEvents?.(events);
      }, 900);
    },
    [onEvents]
  );

  useEffect(() => {
    if (!shouldLoad || playback) return;
    let cancelled = false;
    getPlayback(short.id)
      .then((result) => {
        if (cancelled) return;
        if (result?.hls_url) setPlayback(result);
        else {
          setNote(result?.message || "This vibe can't be played right now.");
          onStateNote?.(result?.state);
        }
      })
      .catch(() => !cancelled && setNote("This vibe can't be played right now."));
    return () => {
      cancelled = true;
    };
  }, [shouldLoad, playback, short.id, onStateNote]);

  useEffect(() => () => flushRef.current && clearTimeout(flushRef.current), []);

  // Explicit pause whenever this card is not the one on screen / app is hidden.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!shouldPlay) {
      video.pause();
      return;
    }
    const attempt = video.play();
    if (attempt?.catch) attempt.catch(() => setPlaying(false));
  }, [shouldPlay, playback]);

  useEffect(() => {
    const onHidden = () => {
      if (document.hidden) videoRef.current?.pause();
      else if (shouldPlay) videoRef.current?.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onHidden);
    return () => document.removeEventListener("visibilitychange", onHidden);
  }, [shouldPlay]);

  const handleTime = () => {
    const video = videoRef.current;
    if (!video || !video.duration || !video.currentTime) return;
    report("play");
    if (video.currentTime >= 3) report("3_second_view");
    const ratio = video.currentTime / video.duration;
    if (ratio >= 0.25) report("25_percent");
    if (ratio >= 0.5) report("50_percent");
    if (ratio >= 0.75) report("75_percent");
    if (ratio >= 0.97) report("completed");
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      {short.cover_url ? (
        <Image src={short.cover_url} alt="" className="absolute inset-0 h-full w-full object-cover" fittingType="fill" />
      ) : null}

      {playback?.hls_url && (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          src={playback.mp4_url || undefined}
          poster={playback.thumbnail_url || short.cover_url || undefined}
          playsInline
          loop
          muted={muted}
          preload={shouldLoad ? "auto" : "none"}
          onLoadedData={() => setReady(true)}
          onPlay={() => {
            setPlaying(true);
            report("play");
          }}
          onPause={() => setPlaying(false)}
          onTimeUpdate={handleTime}
          onClick={togglePlay}
          aria-label={short.caption || `${short.creator?.username || "Creator"} Baddie Reel`}
        >
          {short.captions_url ? <track kind="captions" src={short.captions_url} label="Captions" default /> : null}
        </video>
      )}

      {!playback?.hls_url && !note && (
        <div className="absolute inset-0 flex items-center justify-center text-white/70">
          {shouldLoad ? <Loader2 className="h-6 w-6 animate-spin" /> : null}
        </div>
      )}

      {note && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 p-6 text-center text-sm text-white/80">
          {note}
        </div>
      )}

      {!!playback?.hls_url && (
        <div className="absolute bottom-28 right-3 z-20 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={muted ? "Turn sound on" : "Mute"}
            className="shorts-rail-btn"
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
          {!playing && ready && (
            <button type="button" onClick={togglePlay} aria-label="Play" className="shorts-rail-btn">
              <Play className="h-5 w-5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}