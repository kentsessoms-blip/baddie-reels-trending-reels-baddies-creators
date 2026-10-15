// Mux direct-upload helpers for BaddieVibes native uploads (Phase 2).
//
// Public playback policy — no signing keys required, just the two Mux access
// token secrets the owner saved. Server-side only: the token secret is never
// returned to the browser. A public playback id is NOT access control (anyone
// with the id can stream), which is the intended behaviour for a public feed.

import { secrets } from "base44:runtime";

const MUX_API_BASE = "https://api.mux.com";
const MUX_IMAGE_BASE = "https://image.mux.com";
const MUX_PLAYER_BASE = "https://player.mux.com";

export function muxAccess() {
  const tokenId = secrets.get("MUX_ACCESS_TOKEN_ID") || "";
  const tokenSecret = secrets.get("MUX_ACCESS_SECRET") || "";
  return { tokenId, tokenSecret, configured: !!(tokenId && tokenSecret) };
}

export async function muxRequest(cfg: any, path: string, init: any = {}) {
  if (!cfg.configured) throw new Error("mux_not_configured");
  const auth = btoa(`${cfg.tokenId}:${cfg.tokenSecret}`);
  const res = await fetch(`${MUX_API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${auth}`,
      ...(init.headers || {}),
    },
    signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }
  if (!res.ok) {
    const detail = data?.error?.messages?.join("; ") || data?.error?.message || res.statusText;
    throw new Error(`Mux API ${res.status}: ${detail}`);
  }
  return data;
}

/** Creates a direct upload slot. The browser PUTs the file to `url` afterwards. */
export async function createVibeUpload(
  cfg: any,
  { corsOrigin, passthrough, maxDurationSec = 180 }: any
) {
  const body = {
    cors_origin: corsOrigin,
    timeout: 3600,
    new_asset_settings: {
      playback_policy: "public",
      mp4_support: "none",
      max_duration: maxDurationSec,
      passthrough,
    },
  };
  const data = await muxRequest(cfg, "/video/v1/uploads", { method: "POST", body: JSON.stringify(body) });
  return data.data;
}

export async function getUpload(cfg: any, uploadId: string) {
  const data = await muxRequest(cfg, `/video/v1/uploads/${uploadId}`, { method: "GET" });
  return data.data;
}

export async function getAsset(cfg: any, assetId: string) {
  const data = await muxRequest(cfg, `/video/v1/assets/${assetId}`, { method: "GET" });
  return data.data;
}

/** Deletes a Mux asset. A 404 (already gone) is treated as success. */
export async function deleteAsset(cfg: any, assetId: string) {
  try {
    await muxRequest(cfg, `/video/v1/assets/${assetId}`, { method: "DELETE" });
  } catch (e: any) {
    if (!String(e?.message || "").includes("404")) throw e;
  }
  return true;
}

export function muxThumbnailUrl(playbackId: string) {
  return playbackId ? `${MUX_IMAGE_BASE}/${playbackId}/thumbnail.jpg` : null;
}

export function muxPlayerEmbedUrl(playbackId: string) {
  return playbackId ? `${MUX_PLAYER_BASE}/${playbackId}` : null;
}