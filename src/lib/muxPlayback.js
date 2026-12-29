import Hls from "hls.js";

// Where an uploaded BaddieVibe's video actually comes from, and who can play it.
//
// A native vibe is a public-policy Mux asset: the playback id is not a secret
// (it is the same id handed to the Mux player) and its only rendition is HLS.
// This app creates uploads with `mp4_support: "none"`, so there is no MP4
// rendition to fall back on — and none is invented here.

/** The public HLS URL for a playback id. Nothing is issued or transcoded. */
export function muxHlsUrl(playbackId) {
  const id = String(playbackId || "").trim();
  if (!/^[A-Za-z0-9_-]{6,}$/.test(id)) return null;
  return `https://stream.mux.com/${id}.m3u8`;
}

/** True when this browser plays an HLS URL in a <video> element by itself. */
export function supportsNativeHls(el) {
  if (typeof document === "undefined") return false;
  const video = el || document.createElement("video");
  return typeof video.canPlayType === "function" && video.canPlayType("application/vnd.apple.mpegurl") !== "";
}

/**
 * True when HLS can be played in our own document — natively (iOS Safari), or
 * through hls.js over Media Source (Android Chrome, in-app tabs, desktop
 * Chrome). Only a browser that can do neither is left to the Mux iframe.
 */
export function canPlayHls({
  nativeHls = supportsNativeHls(),
  hlsJs = typeof window !== "undefined" && Hls.isSupported(),
} = {}) {
  // MediaSource globals alone do not establish that the media engine works.
  return Boolean(nativeHls || hlsJs);
}
