import React from "react";
import { Loader2, RotateCcw, Square } from "lucide-react";

export default function VibeRecorderControls({ camera, posting, stage, onPost }) {
  if (camera.file) return (
    <div className="grid gap-3">
      <button type="button" disabled={posting} onClick={() => onPost(camera.file, camera.duration)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-bl-pink px-5 text-sm font-bold text-bl-ink disabled:opacity-50">
        {posting && <Loader2 className="h-4 w-4 animate-spin" />}{posting ? stage || "Posting…" : "Post to My Vibes"}
      </button>
      <button type="button" disabled={posting} onClick={camera.retry} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-bl-ivory/25 px-4 text-sm font-semibold disabled:opacity-50"><RotateCcw className="h-4 w-4" /> Retry recording</button>
    </div>
  );
  if (camera.fallback) return (
    <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-bl-pink px-4 text-center text-sm font-bold text-bl-ink">
      Open device camera
      <input type="file" capture="environment" accept="video/*" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) camera.chooseCapture(file); }} />
    </label>
  );
  return (
    <div className="flex flex-col items-center gap-2">
      <button type="button" aria-label={camera.recording ? "Stop recording" : "Record video"} disabled={camera.opening || (!camera.ready && !camera.error)} onClick={camera.recording ? camera.stop : camera.ready ? camera.start : camera.retry} className="grid h-20 w-20 place-items-center rounded-full border-4 border-bl-ivory bg-destructive text-destructive-foreground shadow-lg disabled:opacity-40">
        {camera.opening ? <Loader2 className="h-7 w-7 animate-spin" /> : camera.recording ? <Square className="h-7 w-7 fill-current" /> : <span className="h-10 w-10 rounded-full border-2 border-current" />}
      </button>
      <span className="text-sm font-semibold">{camera.recording ? "Stop recording" : camera.ready ? "Record" : "Retry camera"}</span>
    </div>
  );
}