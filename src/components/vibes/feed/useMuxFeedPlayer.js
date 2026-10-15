import { useCallback, useEffect, useRef, useState } from "react";

const ORIGIN = "https://player.mux.com";
// Mux's documented Player.js/Open Player protocol; no upload or playback-policy changes.
export default function useMuxFeedPlayer(playing) {
  const frame = useRef(null);
  const [ready, setReady] = useState(false);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const send = useCallback((method, value) => {
    frame.current?.contentWindow?.postMessage(JSON.stringify({ context: "player.js", version: "0.0.11", method, value }), ORIGIN);
  }, []);
  useEffect(() => {
    const receive = (event) => {
      if (event.origin !== ORIGIN || event.source !== frame.current?.contentWindow) return;
      let data;
      try { data = typeof event.data === "string" ? JSON.parse(event.data) : event.data; } catch { return; }
      if (data?.context === "player.js" && data.event === "ready") setReady(true);
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);
  useEffect(() => {
    if (!ready) return;
    send(muted ? "mute" : "unmute");
    send(playing && !paused ? "play" : "pause");
  }, [ready, playing, paused, muted, send]);
  useEffect(() => {
    const visibility = () => send(document.hidden || !playing || paused ? "pause" : "play");
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, [playing, paused, send]);
  const tap = () => {
    if (muted) { send("unmute"); setMuted(false); }
    else { send(paused ? "play" : "pause"); setPaused(!paused); }
  };
  return { frame, ready, muted, paused, tap, toggleMute: () => { send(muted ? "unmute" : "mute"); setMuted(!muted); }, loaded: () => send("addEventListener", "ready") };
}