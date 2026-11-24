import React, { useEffect, useState } from "react";
import { Loader2, UploadCloud, CheckCircle2, AlertTriangle } from "lucide-react";
import { shortsCall } from "@/lib/shorts";

// Metadata + direct upload. Every limit shown here is the server's real limit;
// the server validates again and issues the upload URL itself.
//
// The video file is uploaded straight to the video provider from the browser
// (short-lived, origin-restricted upload URL) — it never passes through this
// app's backend or storage.

function readDuration(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const probe = document.createElement("video");
    probe.preload = "metadata";
    probe.onloadedmetadata = () => {
      const value = Number.isFinite(probe.duration) ? probe.duration : 0;
      URL.revokeObjectURL(url);
      resolve(value);
    };
    probe.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(0);
    };
    probe.src = url;
  });
}

export default function ShortUploadForm({ access, file, source = "upload", onUploaded, onClearFile }) {
  const config = access?.config || {};
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [location, setLocation] = useState("");
  const [visibility, setVisibility] = useState("private");
  const [commentsEnabled, setCommentsEnabled] = useState(true);
  const [duration, setDuration] = useState(0);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    if (!file) {
      setDuration(0);
      return;
    }
    readDuration(file).then((value) => !cancelled && setDuration(value));
    return () => {
      cancelled = true;
    };
  }, [file]);

  const submit = async () => {
    if (!file || busy) return;
    setError(null);

    if (file.size > Number(config.max_file_bytes || 0)) {
      setError(`That file is larger than the ${Math.round(Number(config.max_file_bytes || 0) / (1024 * 1024))} MB limit.`);
      return;
    }
    if (duration && (duration < Number(config.min_duration_seconds) || duration > Number(config.max_duration_seconds))) {
      setError(`Video length must be between ${config.min_duration_seconds} and ${config.max_duration_seconds} seconds.`);
      return;
    }

    setBusy(true);
    setStage("preparing");
    try {
      const created = await shortsCall("createShortUpload", {
        caption,
        hashtags: hashtags.split(/[\s,]+/).filter(Boolean),
        location_label: location,
        visibility,
        comments_enabled: commentsEnabled,
        source,
        aspect_ratio: "9:16",
        declared_bytes: file.size,
        declared_duration_seconds: duration,
      });

      if (!created?.upload?.url) throw new Error("no_upload_url");

      setStage("uploading");
      setProgress(0);
      // XHR (not fetch) so the creator sees real upload progress on a large file.
      await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", created.upload.url);
        xhr.setRequestHeader("Content-Type", file.type || "video/webm");
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
        };
        xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`upload_failed_${xhr.status}`)));
        xhr.onerror = () => reject(new Error("upload_failed"));
        xhr.send(file);
      });
      setProgress(100);

      setStage("done");
      onUploaded?.(created);
    } catch (e) {
      const code = e?.response?.data?.error || e?.message || "upload_failed";
      setError(
        code === "mux_not_configured"
          ? "Video hosting isn't configured yet, so uploads can't be accepted."
          : code === "daily_upload_limit_reached"
            ? "You've reached today's upload limit."
            : code === "account_storage_limit_reached"
              ? "Your account storage limit is reached. Delete a Baddie Reel first."
              : code === "provider_budget_review_required"
                ? "Uploads are paused while provider cost is reviewed."
                : code === "concurrent_upload_limit_reached"
                  ? "A previous upload is still finishing. Try again in a moment."
                  : "That upload didn't complete. Please try again."
      );
      setStage(null);
      setProgress(0);
    } finally {
      setBusy(false);
    }
  };

  if (stage === "done") {
    return (
      <div className="rounded-3xl border border-emerald-400/30 bg-emerald-500/10 p-5 text-center">
        <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-300" />
        <p className="mt-2 text-sm font-bold text-white">Upload complete</p>
        <p className="mt-1 text-xs text-white/70">
          It's processing now, then it goes to manual review. It won't appear publicly until a moderator approves it.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {file ? (
        <div className="flex items-center justify-between rounded-2xl border border-white/12 bg-white/5 px-4 py-3 text-xs text-white/70">
          <span className="truncate">
            {file.name} · {(file.size / (1024 * 1024)).toFixed(1)} MB{duration ? ` · ${Math.round(duration)}s` : ""}
          </span>
          <button type="button" onClick={onClearFile} className="ml-3 shrink-0 font-semibold text-fuchsia-300">
            Remove
          </button>
        </div>
      ) : (
        <p className="rounded-2xl border border-white/12 bg-white/5 px-4 py-3 text-xs text-white/60">
          Record a video or choose one from your device to continue.
        </p>
      )}

      <div>
        <label className="text-[11px] font-bold uppercase tracking-wider text-white/50" htmlFor="short-caption">
          Caption
        </label>
        <textarea
          id="short-caption"
          value={caption}
          onChange={(e) => setCaption(e.target.value.slice(0, Number(config.max_caption_length || 2200)))}
          placeholder="Say something about this Baddie Reel"
          className="mt-1.5 min-h-[84px] w-full rounded-2xl border border-white/12 bg-white/5 p-3 text-sm text-white placeholder:text-white/40 focus:border-fuchsia-400/60 focus:outline-none"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-white/50" htmlFor="short-tags">
            Hashtags (up to {config.max_hashtags})
          </label>
          <input
            id="short-tags"
            value={hashtags}
            onChange={(e) => setHashtags(e.target.value)}
            placeholder="baddie, nightout"
            className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-white/12 bg-white/5 px-3 text-sm text-white placeholder:text-white/40 focus:border-fuchsia-400/60 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-white/50" htmlFor="short-location">
            Location label (optional)
          </label>
          <input
            id="short-location"
            value={location}
            onChange={(e) => setLocation(e.target.value.slice(0, 120))}
            placeholder="Miami, FL — city or venue only"
            className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-white/12 bg-white/5 px-3 text-sm text-white placeholder:text-white/40 focus:border-fuchsia-400/60 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-white/50" htmlFor="short-visibility">
            Visibility
          </label>
          <select
            id="short-visibility"
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-white/12 bg-white/5 px-3 text-sm text-white focus:border-fuchsia-400/60 focus:outline-none"
          >
            <option value="private" className="bg-[#1a1a24]">Private to me</option>
            <option value="public" className="bg-[#1a1a24]">Public once approved</option>
          </select>
        </div>
        <label className="mt-6 flex min-h-[44px] items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/5 px-3 text-sm text-white/80">
          Comments
          <input type="checkbox" checked={commentsEnabled} onChange={(e) => setCommentsEnabled(e.target.checked)} className="h-4 w-4 accent-fuchsia-500" />
        </label>
      </div>

      {error && (
        <p className="flex items-start gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-100">
          <AlertTriangle className="mt-px h-4 w-4 shrink-0" /> {error}
        </p>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={!file || busy}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-fuchsia-500 text-sm font-bold text-white hover:bg-fuchsia-400 disabled:opacity-40"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
        {stage === "uploading" ? `Uploading… ${progress}%` : stage === "preparing" ? "Preparing…" : "Upload reel"}
      </button>
      <p className="text-center text-[11px] text-white/45">
        Uploads go to review first. Nothing becomes public automatically.
      </p>
    </div>
  );
}