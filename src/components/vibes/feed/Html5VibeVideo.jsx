import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

// HTML5 <video> fallback for native vibes that carry a direct MP4 URL but no
// Mux playback id (e.g. curated example reels). Muted autoplay while in view,
// tap to unmute, loop.
export default function Html5VibeVideo({ src, playing, onInteract }) {
  const video = useRef(null);
  const [muted, setMuted] = useState(true);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (playing) { try { el.currentTime = 0; } catch {} el.play().catch(() => {}); }
    else el.pause();
  }, [playing]);
  const toggleMute = () => {
    const el = video.current;
    if (!el) return;
    const next = !el.muted;
    el.muted = next;
    setMuted(next);
    if (!next) el.play().catch(() => {});
    onInteract?.();
  };
  return <div className="absolute inset-0">
    <video ref={video} src={src} className="vf-html-video" muted loop playsInline preload="metadata" onClick={toggleMute} />
    <button type="button" className="vf-sound" onClick={toggleMute} aria-label={muted ? "Turn sound on" : "Mute video"}>
      {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}<span>{muted ? "Tap for sound" : "Sound on"}</span>
    </button>
  </div>;
}