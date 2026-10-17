import { useEffect, useRef, useState } from "react";
import { VIBE_MAX_BYTES, VIBE_MAX_SECONDS } from "@/lib/vibeUpload";
import validateVibeVideo from "@/lib/validateVibeVideo";

export default function useVibeRecorder() {
  const videoRef = useRef(null);
  const session = useRef({ alive: false, stream: null, recorder: null, interval: null, timeout: null });
  const [stream, setStream] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [duration, setDuration] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [recording, setRecording] = useState(false);
  const [opening, setOpening] = useState(true);
  const [fallback, setFallback] = useState(false);
  const [error, setError] = useState("");
  const [facing, setFacing] = useState("user");
  const release = () => {
    clearInterval(session.current.interval);
    clearTimeout(session.current.timeout);
    session.current.stream?.getTracks().forEach((track) => track.stop());
    session.current.stream = null;
  };
  const openCamera = async (mode = facing) => {
    setOpening(true); setError(""); setFile(null); setDuration(null); setElapsed(0);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setFallback(true); setOpening(false); return;
    }
    try {
      const camera = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 720 }, height: { ideal: 1280 } }, audio: true,
      });
      if (!session.current.alive) { camera.getTracks().forEach((track) => track.stop()); return; }
      session.current.stream = camera; setStream(camera); setFallback(false);
    } catch {
      if (session.current.alive) {
        setError("Allow camera and microphone access, or use your device camera below."); setFallback(true);
      }
    } finally { if (session.current.alive) setOpening(false); }
  };
  useEffect(() => {
    session.current.alive = true; openCamera();
    return () => {
      session.current.alive = false;
      const recorder = session.current.recorder;
      if (recorder) { recorder.onstop = null; recorder.ondataavailable = null; recorder.onerror = null; if (recorder.state !== "inactive") recorder.stop(); }
      release();
    };
  }, []);
  useEffect(() => {
    if (!stream || file || !videoRef.current) return;
    videoRef.current.srcObject = stream;
    videoRef.current.play().catch(() => {});
  }, [stream, file]);
  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const stop = () => {
    clearInterval(session.current.interval); clearTimeout(session.current.timeout);
    const recorder = session.current.recorder;
    if (recorder?.state === "recording") recorder.stop();
  };
  const start = () => {
    if (!session.current.stream || recording) return;
    setError("");
    try {
      const mime = ["video/mp4", "video/webm;codecs=vp8,opus", "video/webm"].find((type) => MediaRecorder.isTypeSupported?.(type));
      const recorder = new MediaRecorder(session.current.stream, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: 2500000 });
      const chunks = []; let bytes = 0; let tooLarge = false;
      const started = performance.now();
      recorder.ondataavailable = ({ data }) => {
        if (!data?.size) return;
        chunks.push(data); bytes += data.size;
        if (bytes > VIBE_MAX_BYTES) { tooLarge = true; stop(); }
      };
      recorder.onstop = () => {
        const seconds = Math.min(VIBE_MAX_SECONDS, (performance.now() - started) / 1000);
        const type = (recorder.mimeType || mime || "video/webm").split(";")[0];
        const recorded = new File(chunks, `baddievibe-${Date.now()}.${type.includes("mp4") ? "mp4" : "webm"}`, { type });
        release();
        if (!session.current.alive) return;
        setStream(null); setRecording(false); setElapsed(Math.round(seconds));
        if (tooLarge || recorded.size > VIBE_MAX_BYTES) { setError("Recording reached 200MB. Please retry with a shorter video."); return; }
        if (!recorded.size) { setError("No video was recorded. Please retry."); return; }
        setDuration(seconds); setFile(recorded);
      };
      recorder.onerror = () => {
        recorder.onstop = null; release();
        if (session.current.alive) { setStream(null); setRecording(false); setError("Recording stopped unexpectedly. Please retry."); }
      };
      session.current.recorder = recorder;
      recorder.start(1000); setRecording(true); setElapsed(0);
      session.current.interval = setInterval(() => setElapsed(Math.min(VIBE_MAX_SECONDS, Math.floor((performance.now() - started) / 1000))), 250);
      session.current.timeout = setTimeout(stop, VIBE_MAX_SECONDS * 1000);
    } catch { release(); setStream(null); setFallback(true); setError("In-app recording is unavailable. Use your device camera below."); }
  };
  const flipCamera = async () => {
    if (recording || opening) return;
    const next = facing === "user" ? "environment" : "user";
    setFacing(next);
    release();
    setStream(null);
    await openCamera(next);
  };
  const chooseCapture = async (captured) => {
    setError("");
    try {
      const seconds = await validateVibeVideo(captured);
      if (session.current.alive) { setFile(captured); setDuration(seconds); setElapsed(Math.round(seconds)); }
    } catch (failure) { if (session.current.alive) setError(failure.message); }
  };
  return { videoRef, file, preview, duration, elapsed, recording, opening, fallback, error, facing, ready: !!stream, start, stop, retry: openCamera, flipCamera, chooseCapture };
}