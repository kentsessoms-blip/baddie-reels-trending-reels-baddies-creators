import { base44 } from "@/api/base44Client";

// Client helpers for BaddieVibes (Phase 1 — embed-first).
//
// These only ever build presentation values from what the server already
// stored (platform, video id, embed URL). Nothing here decides permissions,
// moderation state or premium access — those are server-side.

export const REEL_PLATFORM_META = {
  tiktok: { label: "TikTok", color: "#25F4EE" },
  instagram: { label: "Instagram", color: "#E1306C" },
  youtube: { label: "YouTube", color: "#FF0033" },
  facebook: { label: "Facebook", color: "#1877F2" },
  x: { label: "X", color: "#1D9BF0" },
};

export const REEL_STATUS_LABELS = {
  draft: "Profile only",
  pending_review: "Pending review",
  published: "Live on feed",
  rejected: "Not approved",
};

export const REEL_PLATFORM_SUPPORTED = "TikTok, Instagram, YouTube, Facebook or X";

/** Use TikTok's responsive video player, not its full /embed/v2 post card.
 * Normalize saved URLs too, so existing reels and cached feed responses update.
 * YouTube keeps its supported playback parameters.
 */
function withEmbedParams(url) {
  try {
    const parsed = new URL(String(url || "").trim());
    const host = parsed.hostname.toLowerCase().replace(/^(www|m)\./, "");
    if (host === "tiktok.com") {
      const match = parsed.pathname.match(/^\/(?:embed\/v2|player\/v1)\/(\d{6,})\/?$/);
      if (match) return `https://www.tiktok.com/player/v1/${match[1]}?controls=1&description=0&music_info=0&autoplay=0`;
    }
    if (host !== "youtube.com" || !parsed.pathname.startsWith("/embed/")) return url;
    parsed.searchParams.set("rel", "0");
    parsed.searchParams.set("playsinline", "1");
    return parsed.toString();
  } catch {
    return url;
  }
}

/** Reels never autoplay: this is the URL loaded into the iframe on tap. */
export function reelEmbedUrl(reel) {
  if (!reel) return null;
  if (reel.embed_url) return withEmbedParams(reel.embed_url);
  if (reel.reel_embed_url) return withEmbedParams(reel.reel_embed_url);
  const platform = reel.reel_platform || reel.platform;
  const id = reel.reel_video_id || reel.video_id;
  if (!platform || !id) return null;
  if (platform === "tiktok") return withEmbedParams(`https://www.tiktok.com/player/v1/${id}`);
  if (platform === "instagram") return `https://www.instagram.com/reel/${id}/embed/`;
  if (platform === "youtube") return withEmbedParams(`https://www.youtube.com/embed/${id}`);
  if (platform === "facebook") {
    // Only a numeric Facebook video id can be rebuilt into a public video URL.
    if (!/^\d{5,}$/.test(String(id))) return null;
    const canonical = `https://www.facebook.com/watch/?v=${id}`;
    return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(canonical)}&show_text=false&autoplay=false`;
  }
  if (platform === "x") return `https://platform.twitter.com/embed/Tweet.html?id=${id}&dnt=true&theme=dark`;
  return null;
}

/**
 * Mirror of the server's orientation rule: only what the stored record says
 * decides whether the player is vertical or landscape. A YouTube `/shorts/` or
 * Facebook `/reel/` link is vertical; any other YouTube or Facebook link is an
 * ordinary landscape video, and an X post shows in X's own landscape card.
 * Anything uploaded from a phone keeps the vertical feed frame.
 */
export function reelOrientation(reel) {
  if (!reel) return "portrait";
  if (reelIsNative(reel)) return "portrait";
  const platform = reel.reel_platform || reel.platform;
  if (platform === "youtube") {
    return /\/shorts\//i.test(String(reel.url || "")) ? "portrait" : "landscape";
  }
  if (platform === "facebook") {
    return /\/reel\//i.test(String(reel.url || "")) ? "portrait" : "landscape";
  }
  if (platform === "x") return "landscape";
  return "portrait";
}

/**
 * The public link for one vibe: its server-rendered card. Instagram, TikTok and
 * the other unfurlers read a link's title and image from the HTML the server
 * returns and never run the app's JavaScript, so the card has to be rendered
 * there to carry the video's own thumbnail and title. Opening it goes straight
 * to /vibe/{id}, the share page.
 */
export function reelShareUrl(reel) {
  if (!reel || !reel.id) return null;
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  return `${origin}/functions/vibePreview?vibe_id=${encodeURIComponent(reel.id)}`;
}

/**
 * Human label for a vibe's view count, e.g. "1.2K views". The server sends the
 * count it derived from real, de-duplicated plays; when it sends none, this
 * returns null so a surface shows nothing rather than a number it cannot stand
 * behind.
 */
export function reelViewLabel(value) {
  const views = Number(value);
  if (!Number.isFinite(views) || views < 0) return null;
  const formatted = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(views);
  return `${formatted} ${views === 1 ? "view" : "views"}`;
}

/** A native (Mux-uploaded) vibe carries a playback id instead of a platform link. */
export function reelIsNative(reel) {
  return !!(reel && (reel.reel_source === "upload" || reel.source === "upload" || reel.mux_playback_id || reel.playback_id));
}

const NO_PLAYBACK = { kind: "none", playback_id: null, file_url: null, embed_url: null, external_url: null, platform: null, orientation: "portrait" };

/** Recover a Mux playback id from a stored player URL (legacy rows stored one). */
function playbackIdFromPlayerUrl(raw) {
  try {
    const url = new URL(String(raw || "").trim());
    if (url.hostname.toLowerCase() !== "player.mux.com") return null;
    const id = url.pathname.replace(/^\/+/, "").split("/")[0];
    return /^[A-Za-z0-9_-]{6,}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

/** A direct video file — never a player page, an embed page or a website. */
function isDirectVideoUrl(raw) {
  try {
    const url = new URL(String(raw || "").trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    return /\.(mp4|mov|m4v|webm|ogv|ogg)$/i.test(url.pathname);
  } catch {
    return false;
  }
}

/**
 * The only place that decides what can actually play: a Mux playback id, a
 * direct video file, a supported platform embed, or nothing. The feed ships the
 * server's own normalized source, which wins when present so the viewer can
 * never disagree with the server about what is playable.
 */
export function reelPlayback(reel) {
  if (!reel) return { ...NO_PLAYBACK };
  if (reel.playback && typeof reel.playback.kind === "string") {
    const playback = { ...NO_PLAYBACK, ...reel.playback };
    if (playback.kind === "embed") playback.embed_url = withEmbedParams(playback.embed_url);
    return playback;
  }

  const playbackId =
    String(reel.mux_playback_id || reel.playback_id || "").trim() || playbackIdFromPlayerUrl(reel.url);

  const orient = reelOrientation(reel);

  if (reelIsNative(reel)) {
    if (playbackId) return { ...NO_PLAYBACK, orientation: orient, kind: "mux", playback_id: playbackId };
    if (isDirectVideoUrl(reel.url)) return { ...NO_PLAYBACK, orientation: orient, kind: "file", file_url: String(reel.url) };
    return { ...NO_PLAYBACK, orientation: orient };
  }

  const embed = reelEmbedUrl(reel);
  if (embed) {
    return {
      ...NO_PLAYBACK,
      orientation: orient,
      kind: "embed",
      embed_url: embed,
      external_url: reel.url ? String(reel.url) : null,
      platform: reel.reel_platform || reel.platform || null,
    };
  }
  if (isDirectVideoUrl(reel.url)) return { ...NO_PLAYBACK, orientation: orient, kind: "file", file_url: String(reel.url) };
  return { ...NO_PLAYBACK, orientation: orient };
}

/** True only when a real source can play right now — mirrors the server rule. */
export function reelIsPlayable(reel) {
  const playback = reelPlayback(reel);
  if (playback.kind === "none") return false;
  if (playback.kind !== "mux") return true;
  const stage = String(reel?.mux_asset_state || "");
  return stage === "" || stage === "ready";
}

/** ready | processing | failed | unplayable — mirrors the server rule. */
export function reelMediaState(reel) {
  if (reel?.media_state) return reel.media_state;
  if (String(reel?.mux_asset_state || "") === "error") return "failed";
  if (reelIsPlayable(reel)) return "ready";
  const stage = String(reel?.mux_asset_state || "");
  return stage === "uploading" || stage === "processing" ? "processing" : "unplayable";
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
  return REEL_PLATFORM_META[platform]?.label || "Vibe";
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
    if (host === "fb.watch") {
      const code = path.replace(/^\//, "");
      return /^[A-Za-z0-9_-]{5,}$/.test(code) ? { platform: "facebook", video_id: code } : null;
    }
    if (host.endsWith("facebook.com")) {
      const m = path.match(/\/reel\/([A-Za-z0-9_-]{5,})/) || path.match(/\/videos\/(?:[^/]+\/)?(\d{5,})/);
      const watchId = url.searchParams.get("v") || "";
      const id = m ? m[1] : /^\d{5,}$/.test(watchId) ? watchId : "";
      return id ? { platform: "facebook", video_id: id } : null;
    }
    if (host.endsWith("x.com") || host.endsWith("twitter.com")) {
      const m = path.match(/\/(?:status|statuses)\/(\d{5,})/);
      return m ? { platform: "x", video_id: m[1] } : null;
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

/**
 * Counts one share of a vibe. The server decides whether this viewer is a new
 * share and returns the vibe's total, so callers just display it: a failure here
 * must never stop the share itself, which is why callers ignore rejections.
 */
export async function recordVibeShare(vibe, surface = "reels_feed") {
  if (!vibe?.id) return null;
  const res = await reelCall("shareVibe", {
    vibe_id: vibe.id,
    surface,
    viewer_session: reelViewerSession(),
    device_type: reelDeviceType(),
  });
  return res?.counted ? res.shares : null;
}

export function reelDeviceType() {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w <= 640) return "mobile";
  if (w <= 1024) return "tablet";
  return "desktop";
}