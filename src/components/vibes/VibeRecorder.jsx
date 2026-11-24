import React from "react";
import { X } from "lucide-react";
import useVibeRecorder from "@/components/vibes/useVibeRecorder";
import VibeRecorderControls from "@/components/vibes/VibeRecorderControls";

const clock = (seconds) => `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;
export default function VibeRecorder({ posting, stage, onPost, onClose, progress, onCancelUpload }) {
  const camera = useVibeRecorder();
  return (
    <section aria-label="Record a Baddie Reel" className="w-full min-w-0 space-y-4 overflow-hidden rounded-2xl border border-bl-ivory/20 bg-bl-panel p-4 text-bl-ivory">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-heading text-lg font-bold">Record a Baddie Reel</h3>
        <button type="button" disabled={posting} onClick={onClose} aria-label="Close recorder" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-bl-ivory/25 text-bl-ivory disabled:opacity-60"><X className="h-5 w-5" /></button>
      </div>
      <div className="relative mx-auto aspect-[9/16] max-h-[55dvh] w-full max-w-[280px] overflow-hidden rounded-2xl bg-bl-ink">
        {camera.preview ? <video key="review" src={camera.preview} controls playsInline className="h-full w-full object-contain" aria-label="Review your recorded Baddie Reel" /> : <video key="camera" ref={camera.videoRef} muted playsInline autoPlay className="h-full w-full object-cover" aria-label="Live camera preview" />}
        {camera.opening && <p role="status" className="absolute inset-0 grid place-items-center bg-bl-ink/80 text-sm">Opening camera…</p>}
        <p role="timer" aria-label="Recording duration" className="absolute right-3 top-3 rounded-full bg-bl-ink/85 px-3 py-2 font-mono text-sm font-bold">{camera.recording && <span className="mr-2 text-destructive">●</span>}{clock(camera.elapsed)} / 03:00</p>
      </div>
      {camera.error && <p role="alert" className="rounded-xl border border-destructive/40 p-3 text-sm">{camera.error}</p>}
      <VibeRecorderControls camera={camera} posting={posting} stage={stage} onPost={onPost} progress={progress} onCancelUpload={onCancelUpload} />
      <p className="text-center text-xs leading-relaxed text-bl-ivory/75">3 minutes maximum · 200MB maximum. Review before posting. Public feed submissions still need moderation.</p>
    </section>
  );
}