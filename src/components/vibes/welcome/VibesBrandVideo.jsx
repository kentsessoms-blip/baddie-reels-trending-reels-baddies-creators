import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export default function VibesBrandVideo({ src, poster }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [needsGesture, setNeedsGesture] = useState(false);
  const reduced = useRef(typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !reduced.current) {
        video.play().then(() => { setPlaying(true); setNeedsGesture(false); }).catch(() => setNeedsGesture(true));
      } else {
        video.pause();
        setPlaying(false);
      }
    }, { threshold: 0.35 });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => { setPlaying(true); setNeedsGesture(false); }).catch(() => setNeedsGesture(true));
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  return (
    <div className="vw-video-frame">
      <video ref={ref} src={src} poster={poster} muted playsInline loop preload="metadata" aria-label="Baddie Reels brand intro" className="vw-video-el" />
      <button type="button" onClick={toggle} className="vw-video-toggle" aria-label={playing ? "Pause brand video" : "Play brand video"}>
        {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
      </button>
      {needsGesture && !playing && <span className="vw-video-hint">Tap to play</span>}
    </div>
  );
}