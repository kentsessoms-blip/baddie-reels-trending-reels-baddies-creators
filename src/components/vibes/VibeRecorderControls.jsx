import React, { useState } from "react";
import { Loader2, RotateCcw, Square, SwitchCamera, X } from "lucide-react";

export default function VibeRecorderControls({ camera, posting, stage, onPost, progress, onCancelUpload }) {
  const [caption, setCaption] = useState("");
  const [theme, setTheme] = useState("");
  if (camera.file) return (
    <div className="grid gap-3">
      <textarea value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={500} rows={2} placeholder="Write a caption… #hashtags welcome" className="min-h-11 w-full resize-none rounded-xl border border-bl-ivory/25 bg-bl-ink px-3 py-2 text-sm text-bl-ivory placeholder:text-bl-ivory/55 focus:outline-none focus:ring-1 focus:ring-bl-pink" />
      <select value={theme} onChange={(e) => setTheme(e.target.value)} className="min-h-11 rounded-xl border border-bl-ivory/20 bg-bl-ink px-3 text-sm text-bl-ivory focus:outline-none focus:ring-1 focus:ring-bl-pink">
        <option value="">No category</option>
        <option value="lifestyle">Lifestyle</option>
        <option value="business">Business</option>
        <option value="beauty">Beauty</option>
      </select>
      {posting && progress != null && progress > 0 && <div className="flex items-center gap-2"><div className="h-2 flex-1 overflow-hidden rounded-full bg-bl-ivory/10"><div className="h-full rounded-full bg-bl-pink transition-all duration-300" style={{ width: `${Math.min(100, progress)}%` }} /></div><span className="text-xs font-semibold text-bl-ivory/70">{progress}%</span></div>}
      <button type="button" disabled={posting} onClick={() => onPost(camera.file, camera.duration, { caption: caption.trim(), theme })} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-bl-pink px-5 text-sm font-bold text-bl-ink disabled:opacity-60">
        {posting && <Loader2 className="h-4 w-4 animate-spin" />}{posting ? stage || "Posting…" : "Post to My Vibes"}
      </button>
      <div className="flex gap-2">
        <button type="button" disabled={posting} onClick={camera.retry} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-bl-ivory/25 px-4 text-sm font-semibold disabled:opacity-60"><RotateCcw className="h-4 w-4" /> Retake</button>
        {posting && onCancelUpload && <button type="button" onClick={onCancelUpload} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-rose-400/40 px-4 text-sm font-semibold text-rose-300"><X className="h-4 w-4" /> Cancel</button>}
      </div>
    </div>
  );
  if (camera.fallback) return (
    <div className="grid gap-3">
      <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-bl-pink px-4 text-center text-sm font-bold text-bl-ink">
        Open device camera
        <input type="file" capture="environment" accept="video/*" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) camera.chooseCapture(file); }} />
      </label>
      <p className="text-center text-xs leading-relaxed text-bl-ivory/75">In-app recording isn't supported on this browser. Use your device camera to record, then the video appears here for review.</p>
    </div>
  );
  return (
    <div className="flex flex-col items-center gap-2">
      <button type="button" aria-label={camera.recording ? "Stop recording" : "Record video"} disabled={camera.opening || (!camera.ready && !camera.error)} onClick={camera.recording ? camera.stop : camera.ready ? camera.start : camera.retry} className="grid h-20 w-20 place-items-center rounded-full border-4 border-bl-ivory bg-destructive text-destructive-foreground shadow-lg disabled:opacity-60">
        {camera.opening ? <Loader2 className="h-7 w-7 animate-spin" /> : camera.recording ? <Square className="h-7 w-7 fill-current" /> : <span className="h-10 w-10 rounded-full border-2 border-current" />}
      </button>
      <span className="text-sm font-semibold text-bl-ivory">{camera.recording ? "Stop recording" : camera.ready ? "Record" : "Retry camera"}</span>
      {camera.ready && !camera.recording && <button type="button" onClick={camera.flipCamera} disabled={camera.opening} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-bl-ivory/25 px-4 text-sm font-semibold disabled:opacity-60"><SwitchCamera className="h-4 w-4" /> Flip camera</button>}
    </div>
  );
}