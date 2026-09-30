// Mux integration helpers — server-side only.
//
// Credentials live ONLY in app encrypted secrets and are never returned to the
// frontend, logged, or embedded in a response. When Mux is not configured the
// helpers report exactly what is missing so the app can render an honest
// configuration state instead of fake playback.
//
// A Mux playback ID is NOT an access control. Every asset is created with the
// `signed` playback policy, `master_access: none` (no downloadable original),
// and playback requires a short-lived RS256 playback token issued only after
// the backend authorizes the viewer.

import { secrets } from "base44:runtime";

const MUX_API_BASE = "https://api.mux.com";
const MUX_STREAM_BASE = "https://stream.mux.com";
const MUX_IMAGE_BASE = "https://image.mux.com";

export function muxConfig() {
  const tokenId = secrets.get("MUX_TOKEN_ID") || "";
  const tokenSecret = secrets.get("MUX_TOKEN_SECRET") || "";
  const webhookSecret = secrets.get("MUX_WEBHOOK_SECRET") || "";
  const signingKeyId = secrets.get("MUX_SIGNING_KEY_ID") || "";
  const signingPrivateKey = secrets.get("MUX_SIGNING_PRIVATE_KEY") || "";

  const missing: string[] = [];
  if (!tokenId) missing.push("MUX_TOKEN_ID");
  if (!tokenSecret) missing.push("MUX_TOKEN_SECRET");
  if (!webhookSecret) missing.push("MUX_WEBHOOK_SECRET");
  if (!signingKeyId) missing.push("MUX_SIGNING_KEY_ID");
  if (!signingPrivateKey) missing.push("MUX_SIGNING_PRIVATE_KEY");

  return {
    tokenId,
    tokenSecret,
    webhookSecret,
    signingKeyId,
    signingPrivateKey,
    missing,
    apiConfigured: !!(tokenId && tokenSecret),
    webhookConfigured: !!webhookSecret,
    playbackConfigured: !!(signingKeyId && signingPrivateKey),
    fullyConfigured: missing.length === 0,
  };
}

export async function muxApi(cfg: any, path: string, init: any = {}) {
  const auth = btoa(`${cfg.tokenId}:${cfg.tokenSecret}`);
  const res = await fetch(`${MUX_API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${auth}`,
      ...(init.headers || {}),
    },
  });
  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    const detail = data?.error?.messages?.join("; ") || data?.error?.message || res.statusText;
    throw new Error(`Mux API ${res.status}: ${detail}`);
  }
  return data;
}

/**
 * Creates a short-lived direct upload URL. `cors_origin` is restricted to the
 * exact approved origin so only this app can upload to the URL.
 */
export async function createDirectUpload(
  cfg: any,
  { origin, shortId, maxResolutionTier = "720p", mp4Rendition = "720p" }: any
) {
  const body = {
    cors_origin: origin,
    timeout: 3600,
    new_asset_settings: {
      playback_policies: ["signed"],
      max_resolution_tier: maxResolutionTier,
      static_renditions: [{ resolution: mp4Rendition }],
      passthrough: shortId,
      master_access: "none",
    },
  };
  const data = await muxApi(cfg, "/video/v1/uploads", { method: "POST", body: JSON.stringify(body) });
  return data.data;
}

export async function getAsset(cfg: any, assetId: string) {
  const data = await muxApi(cfg, `/video/v1/assets/${assetId}`, { method: "GET" });
  return data.data;
}

export async function getUpload(cfg: any, uploadId: string) {
  const data = await muxApi(cfg, `/video/v1/uploads/${uploadId}`, { method: "GET" });
  return data.data;
}

function b64urlFromBytes(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlJson(obj: any): string {
  return btoa(JSON.stringify(obj)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const b64 = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

/** RS256 signed playback token — issued only after authorization. */
export async function issuePlaybackToken(cfg: any, playbackId: string, ttlSeconds = 900): Promise<string | null> {
  if (!cfg.playbackConfigured || !playbackId) return null;
  const header = { alg: "RS256", typ: "JWT", kid: cfg.signingKeyId };
  const payload = {
    sub: playbackId,
    aud: "v",
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    kid: cfg.signingKeyId,
  };
  const signingInput = `${b64urlJson(header)}.${b64urlJson(payload)}`;
  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToArrayBuffer(cfg.signingPrivateKey),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(signingInput));
  return `${signingInput}.${b64urlFromBytes(sig)}`;
}

/** Signed, short-lived playback + thumbnail URLs. Never exposes the original file. */
export function signedPlaybackUrls(playbackId: string, token: string, ttlSeconds = 900) {
  const q = `?token=${encodeURIComponent(token)}`;
  return {
    playback_id: playbackId,
    hls_url: `${MUX_STREAM_BASE}/${playbackId}.m3u8${q}`,
    mp4_url: `${MUX_STREAM_BASE}/${playbackId}/720p.mp4${q}`,
    thumbnail_url: `${MUX_IMAGE_BASE}/${playbackId}/thumbnail.jpg${q}`,
    expires_at: new Date(Date.now() + ttlSeconds * 1000).toISOString(),
  };
}

function hex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

/**
 * Verifies the Mux webhook signature over the RAW request body.
 * Header shape: `mux-signature: t=<unix>,v1=<hex hmac>`.
 * Rejects timestamps outside a 5-minute replay window.
 */
export async function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
  toleranceSeconds = 300
): Promise<boolean> {
  if (!signatureHeader || !secret) return false;
  const parts: Record<string, string> = {};
  for (const piece of signatureHeader.split(",")) {
    const [k, v] = piece.split("=");
    if (k && v) parts[k.trim()] = v.trim();
  }
  const t = parts.t;
  const v1 = parts.v1;
  if (!t || !v1) return false;
  const age = Math.abs(Date.now() / 1000 - Number(t));
  if (!Number.isFinite(age) || age > toleranceSeconds) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${rawBody}`));
  return timingSafeEqual(hex(sig), v1.toLowerCase());
}

/** Estimated encoding cost accrual for budget guarding (not a bill). */
export const ESTIMATED_ENCODE_CENTS_PER_MINUTE = 5;