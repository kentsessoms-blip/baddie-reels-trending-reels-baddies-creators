import { base44 } from "@/api/base44Client";

// Client helpers for BaddieVibes (Phase 1 — embed-first).
//
// These only ever build presentation values from what the server already
// stored (platform, video id, embed URL). Nothing here decides permissions,
// moderation state or premium access — those are server-side.

export const REEL_PLATFORM_META = {
  tiktok: { label: "TikTok", color: "#25F4EE" },
  instagram: { label: "Instagram", color: "#E1306C" },
  youtube: { label: "YouTube Shorts", color: "#FF0033" },
};

export const REEL_STATUS_LABELS = {
  draft: "Profile only",
  pending_review: "In review",
  published: "In the BaddieVibes feed",
  rejected: "Not approved",
};

export const REEL_PLATFORM_SUPPORTED = "TikTok, Instagram Reels or YouTube Shorts";

/** Reels never autoplay: this is the URL loaded into the iframe on tap. */
export function reelEmbedUrl(reel) {
  if (!reel) return null;
  if (reel.embed_url) return reel.embed_url;
  if (reel.reel_embed_url) return reel.reel_embed_url;
  const platform = reel.reel_platform || reel.platform;
  const id = reel.reel_video_id || reel.video_id;
  if (!platform || !id) return null;
  if (platform === "tiktok") return `https://www.tiktok.com/embed/v2/${id}`;
  if (platform === "instagram") return `https://www.instagram.com/reel/${id}/embed/`;
  if (platform === "youtube") return `https://www.youtube.com/embed/${id}`;
  return null;
}

/** A native (Mux-uploaded) vibe carries a playback id instead of a platform link. */
export function reelIsNative(reel) {
  return !!(reel && (reel.reel_source === "upload" || reel.source === "upload" || reel.mux_playback_id || reel.playback_id));
}

export function muxThumbnailUrl(playbackId) {
  return playbackId ? `https://image.mux.com/${playbackId}/thumbnail.jpg` : null;
}

export function muxPlayerEmbedUrl(playbackId) {
  return playbackId ? `https://player.mux.com/${playbackId}` : null;
}

/** YouTube stills are public; native vibes use the Mux thumbnail; the other platforms need a member thumbnail. */
export function reelThumbnailUrl(reel) {
  if (!reel) return null;
  if (reel.reel_thumbnail) return reel.reel_thumbnail;
  if (reel.thumbnail) return reel.thumbnail;
  if (reelIsNative(reel)) {
    const pid = reel.mux_playback_id || reel.playback_id;
    if (pid) return muxThumbnailUrl(pid);
  }
  const platform = reel.reel_platform || reel.platform;
  const id = reel.reel_video_id || reel.video_id;
  if (platform === "youtube" && id) return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  return null;
}

/** Gradient placeholder in the member's own theme colour. */
export function reelPlaceholderStyle(theme, platform) {
  const base = theme || "#ec4899";
  const accent = REEL_PLATFORM_META[platform]?.color || "#22d3ee";
  return { background: `radial-gradient(120% 90% at 20% 10%, ${accent}55, transparent 60%), linear-gradient(150deg, ${base}66, #0b0b12 78%)` };
}

export function reelPlatformLabel(platform) {
  return REEL_PLATFORM_META[platform]?.label || "Short video";
}

/** Mirror of the server rule, for instant feedback while typing a URL. */
export function detectReelClient(raw) {
  try {
    const url = new URL(String(raw || "").trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    const host = url.hostname.toLowerCase().replace(/^(www|m|vm|vt)\./, "");
    const path = url.pathname.replace(/\/+$/, "");
    if (host.endsWith("tiktok.com")) {
      const m = path.match(/\/(?:video|v)\/(\d{6,})/);
      return m ? { platform: "tiktok", video_id: m[1] } : null;
    }
    if (host.endsWith("instagram.com")) {
      const m = path.match(/\/(reel|reels|p|tv)\/([A-Za-z0-9_-]{5,})/);
      return m ? { platform: "instagram", video_id: m[2] } : null;
    }
    if (host === "youtu.be") {
      const id = path.replace(/^\//, "");
      return /^[A-Za-z0-9_-]{6,}$/.test(id) ? { platform: "youtube", video_id: id } : null;
    }
    if (host.endsWith("youtube.com")) {
      const m = path.match(/\/(?:shorts|embed)\/([A-Za-z0-9_-]{6,})/);
      const id = m ? m[1] : url.searchParams.get("v") || "";
      return /^[A-Za-z0-9_-]{6,}$/.test(id) ? { platform: "youtube", video_id: id } : null;
    }
    return null;
  } catch {
    return null;
  }
}

/** Per-browser session id, used only to de-duplicate tap events. */
export function reelViewerSession() {
  if (typeof window === "undefined") return "anonymous";
  try {
    const key = "baddie_reel_session";
    let id = sessionStorage.getItem(key);
    if (!id) {
      id = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      sessionStorage.setItem(key, id);
    }
    return id;
  } catch {
    return "anonymous";
  }
}

export async function reelCall(fn, payload = {}) {
  const res = await base44.functions.invoke(fn, payload);
  return res?.data ?? res;
}

export function reelDeviceType() {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w <= 640) return "mobile";
  if (w <= 1024) return "tablet";
  return "desktop";
}