import React, { useCallback, useEffect, useRef, useState } from "react";
import { Camera, Square, RotateCcw, AlertTriangle } from "lucide-react";

// Camera capture. Recording is purely local — the resulting file is uploaded
// straight to the video provider, never through this app's servers.
export default function ShortRecorder({ maxSeconds, onRecorded, onUnsupported }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const [ready, setReady] = useState(false);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState(null);
  const [preview, setPreview] = useState(null);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const openCamera = useCallback(async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Recording isn't supported in this browser. Upload a video instead.");
      onUnsupported?.();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", aspectRatio: 9 / 16 },
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setReady(true);
    } catch {
      setError("Camera access was blocked. Allow camera and microphone, or upload a video instead.");
      onUnsupported?.();
    }
  }, [onUnsupported]);

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
    stopStream();
  }, [stopStream]);

  const stop = useCallback(() => {
    recorderRef.current?.state === "recording" && recorderRef.current.stop();
    if (timerRef.current) clearInterval(timerRef.current);
    setRecording(false);
  }, []);

  const start = () => {
    if (!streamRef.current) return;
    const mime = ["video/webm;codecs=vp9,opus", "video/webm", "video/mp4"].find((t) => MediaRecorder.isTypeSupported?.(t));
    const recorder = new MediaRecorder(streamRef.current, mime ? { mimeType: mime } : undefined);
    chunksRef.current = [];
    recorder.ondataavailable = (e) => e.data?.size && chunksRef.current.push(e.data);
    recorder.onstop = () => {
      const type = mime || "video/webm";
      const blob = new Blob(chunksRef.current, { type });
      const ext = type.includes("mp4") ? "mp4" : "webm";
      const file = new File([blob], `baddie-short.${ext}`, { type });
      stopStream();
      setPreview({ url: URL.createObjectURL(blob), seconds: elapsed });
      onRecorded?.(file);
    };
    recorderRef.current = recorder;
    recorder.start();
    setRecording(true);
    setElapsed(0);
    timerRef.current = setInterval(() => {
      setElapsed((value) => {
        const next = value + 1;
        if (next >= maxSeconds) stop();
        return next;
      });
    }, 1000);
  };

  const reset = () => {
    setPreview(null);
    setElapsed(0);
    onRecorded?.(null);
    openCamera();
  };

  return (
    <div className="space-y-3">
      <div className="relative mx-auto aspect-[9/16] w-full max-w-[300px] overflow-hidden rounded-3xl border border-white/12 bg-black">
        {preview ? (
          <video src={preview.url} controls playsInline className="h-full w-full object-cover" />
        ) : (
          <video ref={videoRef} muted playsInline className="h-full w-full object-cover" />
        )}

        {!ready && !preview && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
            <Camera className="h-7 w-7 text-fuchsia-300" />
            <button type="button" onClick={openCamera} className="min-h-[44px] rounded-full bg-fuchsia-500 px-5 text-sm font-bold text-white">
              Allow camera
            </button>
          </div>
        )}

        {recording && (
          <div className="absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-fuchsia-300">
            ● {elapsed}s / {maxSeconds}s
          </div>
        )}
      </div>

      {error && (
        <p className="flex items-start gap-2 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-100">
          <AlertTriangle className="mt-px h-4 w-4 shrink-0" /> {error}
        </p>
      )}

      <div className="flex justify-center gap-3">
        {preview ? (
          <button type="button" onClick={reset} className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 px-5 text-sm font-semibold text-white">
            <RotateCcw className="h-4 w-4" /> Record again
          </button>
        ) : recording ? (
          <button type="button" onClick={stop} className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-rose-500 px-6 text-sm font-bold text-white">
            <Square className="h-4 w-4" /> Stop
          </button>
        ) : (
          <button
            type="button"
            onClick={start}
            disabled={!ready}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-fuchsia-500 px-6 text-sm font-bold text-white disabled:opacity-40"
          >
            <Camera className="h-4 w-4" /> Start recording
          </button>
        )}
      </div>

      <p className="text-center text-[11px] text-white/45">Up to {maxSeconds} seconds. Your video uploads straight to the video provider.</p>
    </div>
  );
}