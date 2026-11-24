import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, Upload, Camera, Trash2 } from "lucide-react";
import ShortRecorder from "@/components/shorts/ShortRecorder";
import ShortUploadForm from "@/components/shorts/ShortUploadForm";
import ShortsGateNotice from "@/components/shorts/ShortsGateNotice";
import { shortsCall } from "@/lib/shorts";

const STATUS_COPY = {
  uploading: { label: "Uploading", tone: "text-white/60" },
  processing: { label: "Processing", tone: "text-amber-300" },
  pending_review: { label: "Awaiting review", tone: "text-sky-300" },
  published: { label: "Published", tone: "text-emerald-300" },
  failed: { label: "Failed", tone: "text-rose-300" },
  removed: { label: "Removed", tone: "text-white/40" },
};

export default function CreateShort() {
  const [access, setAccess] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState("record");
  const [file, setFile] = useState(null);
  const [notice, setNotice] = useState(null);
  const [shortId, setShortId] = useState(null);

  const refresh = async () => {
    try {
      setAccess(await shortsCall("getShortsAccess", {}));
    } catch {
      setAccess({ entitlement: { allowed: false, reason: "unavailable" }, blocking_reasons: [] });
    }
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  const remove = async (id) => {
    try {
      await shortsCall("manageShort", { action: "delete_own", short_id: id });
      refresh();
    } catch {
      setNotice("That vibe couldn't be deleted.");
    }
  };

  if (!loading && !access?.entitlement?.can_upload) {
    return (
      <div className="min-h-[100dvh] bg-black">
        <ShortsGateNotice access={access} loading={loading} />
      </div>
    );
  }

  const quota = access?.quota;
  const myShorts = access?.my_shorts || [];

  return (
    <div className="min-h-[100dvh] bg-black px-4 pb-14 pt-4 text-white">
      <div className="mx-auto max-w-xl">
        <div className="mb-5 flex items-center justify-between">
          <Link to="/vibes" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Baddie Reels
          </Link>
          {quota && (
            <span className="rounded-full border border-white/12 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/60">
              {quota.uploads_today}/{quota.daily_upload_limit} uploaded today
            </span>
          )}
        </div>

        <h1 className="font-heading text-2xl font-bold tracking-tight">Create a Baddie Reel</h1>
        <p className="mt-1 text-xs text-white/55">
          {access?.config?.min_duration_seconds}–{access?.config?.max_duration_seconds} seconds ·{" "}
          {Math.round(Number(access?.config?.max_file_bytes || 0) / (1024 * 1024))} MB max
        </p>

        <div className="mt-5 flex gap-2">
          {[
            { id: "record", label: "Record", Icon: Camera },
            { id: "upload", label: "Upload", Icon: Upload },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-2xl text-sm font-bold transition ${
                mode === id ? "bg-fuchsia-500 text-white" : "border border-white/12 bg-white/5 text-white/70"
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>

        <div className="mt-5">
          {mode === "record" ? (
            <ShortRecorder
              maxSeconds={Number(access?.config?.max_duration_seconds || 60)}
              onRecorded={(recorded) => {
                setFile(recorded);
                setNotice(recorded ? null : "Recording cleared.");
              }}
              onUnsupported={() => setMode("upload")}
            />
          ) : (
            <label className="flex min-h-[132px] cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl border border-dashed border-white/20 bg-white/5 text-center">
              <Upload className="h-6 w-6 text-fuchsia-300" />
              <span className="text-sm font-semibold text-white/85">{file ? "Replace video" : "Choose a video"}</span>
              <span className="text-[11px] text-white/45">MP4 or WebM</span>
              <input
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => {
                  setFile(e.target.files?.[0] || null);
                  setNotice(null);
                }}
              />
            </label>
          )}
        </div>

        {notice && <p className="mt-3 text-center text-xs text-white/60">{notice}</p>}

        {!!file && (
          <div className="mt-6 border-t border-white/10 pt-6">
            <ShortUploadForm
              access={access}
              file={file}
              source={mode === "record" ? "camera" : "upload"}
              onClearFile={() => setFile(null)}
              onUploaded={(created) => setShortId(created?.short_id || null)}
            />
          </div>
        )}

        <div className="mt-8">
          <h2 className="text-sm font-bold text-white/80">Your Baddie Reels</h2>
          {shortId && (
            <p className="mt-2 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-100">
              Uploaded. Refresh to follow it through processing and review.
            </p>
          )}
          {loading ? (
            <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-white/40" /></div>
          ) : myShorts.length ? (
            <ul className="mt-3 space-y-2">
              {myShorts.map((s) => {
                const status = STATUS_COPY[s.status] || STATUS_COPY.uploading;
                return (
                  <li key={s.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] text-white/85">{s.caption || "Untitled vibe"}</p>
                      <p className="text-[11px] text-white/45">
                        <span className={status.tone}>{status.label}</span> · /short/{s.short_code}
                        {s.failure_reason ? ` · ${s.failure_reason}` : ""}
                      </p>
                    </div>
                    {s.status === "published" && (
                      <Link to={`/short/${s.short_code}`} className="shrink-0 text-[11px] font-semibold text-fuchsia-300">
                        Open
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => remove(s.id)}
                      aria-label="Delete vibe"
                      className="shrink-0 p-1.5 text-white/40 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-white/45">Nothing uploaded yet.</p>
          )}
          <button type="button" onClick={refresh} className="mt-4 w-full min-h-[44px] rounded-full border border-white/15 text-sm font-semibold text-white/75">
            Refresh status
          </button>
        </div>
      </div>
    </div>
  );
}