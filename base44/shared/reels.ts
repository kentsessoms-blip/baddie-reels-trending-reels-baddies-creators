// Baddie Reels (Phase 1 — embed-first) shared rules. Server-side only.
//
// Phase 1 hosts NO video: a reel is a link to a video on TikTok, Instagram,
// YouTube, Facebook or X, and the embed is loaded only when a viewer
// taps the card. Nothing here trusts a client-supplied platform, embed URL or
// moderation state — every value is derived from the stored link, so a reel can
// only reach the public feed through the server's own validation and queue.

import { SHORTS_ORG_ID } from "./shortsConfig.ts";
import { effectiveProfileVisibility } from "./profileSchedule.ts";

export const REEL_CATEGORY = "reel";
export const REEL_PLATFORMS = ["tiktok", "instagram", "youtube", "facebook", "x"];
export const REEL_STATUS_DRAFT = "draft";
export const REEL_STATUS_PENDING = "pending_review";
export const REEL_STATUS_PUBLISHED = "published";
export const REEL_STATUS_REJECTED = "rejected";
export const REEL_SOURCE_EMBED = "embed";
export const REEL_SOURCE_UPLOAD = "upload";
export const REEL_THEMES = ["lifestyle", "business", "beauty"];

export const REEL_FEED_LIMIT = 30;
export const REEL_CANDIDATE_LIMIT = 60;
export const REEL_TRENDING_WINDOW_HOURS = 168;
export const REEL_STORAGE_ORG = SHORTS_ORG_ID;
// A reel tap is the only signal a Phase 1 reel has (there is no playback
// telemetry through a third-party embed), so it carries an explicit, bounded
// weight of its own. Set server-side only — never from the client.
export const REEL_TAP_WEIGHT = 1;

export type DetectedReel = {
  platform: string;
  video_id: string;
  embed_url: string;
  thumbnail_url: string | null;
  url: string;
};

/** Host match that tolerates the mobile/short variants of each platform. */
function platformForHost(host: string): string | null {
  const h = host.toLowerCase().replace(/^(www|m|vm|vt)\./, "");
  if (h === "tiktok.com" || h.endsWith(".tiktok.com")) return "tiktok";
  if (h === "instagram.com" || h.endsWith(".instagram.com")) return "instagram";
  if (h === "youtu.be") return "youtube";
  if (h === "youtube.com" || h.endsWith(".youtube.com")) return "youtube";
  if (h === "fb.watch" || h === "facebook.com" || h.endsWith(".facebook.com")) return "facebook";
  if (h === "x.com" || h.endsWith(".x.com") || h === "twitter.com" || h.endsWith(".twitter.com")) return "x";
  return null;
}

function youtubeEmbed(id: string) {
  return {
    platform: "youtube",
    video_id: id,
    embed_url: `https://www.youtube.com/embed/${id}`,
    // The only provider that exposes a stable public still image.
    thumbnail_url: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  };
}

/**
 * Validates a short-video URL and derives everything needed to render it.
 * Returns null for anything that is not a supported short video — a normal
 * profile link is never silently promoted to a reel.
 */
export function detectReel(rawUrl: string): DetectedReel | null {
  let url: URL;
  try {
    url = new URL(String(rawUrl || "").trim());
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;

  const platform = platformForHost(url.hostname);
  if (!platform) return null;
  const path = url.pathname.replace(/\/+$/, "");

  if (platform === "tiktok") {
    const m = path.match(/\/(?:video|v)\/(\d{6,})/);
    if (!m) return null;
    return {
      platform: "tiktok",
      video_id: m[1],
      embed_url: `https://www.tiktok.com/player/v1/${m[1]}?controls=1&description=0&music_info=0&autoplay=0`,
      thumbnail_url: null,
      url: url.toString(),
    };
  }

  if (platform === "instagram") {
    const m = path.match(/\/(reel|reels|p|tv)\/([A-Za-z0-9_-]{5,})/);
    if (!m) return null;
    const kind = m[1] === "reels" ? "reel" : m[1];
    return {
      platform: "instagram",
      video_id: m[2],
      embed_url: `https://www.instagram.com/${kind}/${m[2]}/embed/`,
      thumbnail_url: null,
      url: url.toString(),
    };
  }

  if (platform === "facebook") {
    const reelMatch = path.match(/\/reel\/([A-Za-z0-9_-]{5,})/);
    const videoMatch = path.match(/\/videos\/(?:[^/]+\/)?(\d{5,})/);
    const watchId = url.searchParams.get("v") || "";
    const shortCode = url.hostname.toLowerCase() === "fb.watch" ? path.replace(/^\//, "") : "";
    const id = reelMatch ? reelMatch[1] : videoMatch ? videoMatch[1] : /^\d{5,}$/.test(watchId) ? watchId : shortCode;
    if (!/^[A-Za-z0-9_-]{5,}$/.test(id)) return null;
    const canonical = reelMatch
      ? `https://www.facebook.com/reel/${id}`
      : videoMatch
        ? `https://www.facebook.com${path}`
        : shortCode
          ? url.toString()
          : `https://www.facebook.com/watch/?v=${id}`;
    return {
      platform: "facebook",
      video_id: id,
      // Facebook's own video plugin, pointed at the canonical public video URL.
      // Facebook renders the player, so nothing here is an embed bypass.
      embed_url: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(canonical)}&show_text=false&autoplay=false`,
      thumbnail_url: null,
      url: url.toString(),
    };
  }

  if (platform === "x") {
    const m = path.match(/\/(?:status|statuses)\/(\d{5,})/);
    if (!m) return null;
    return {
      platform: "x",
      video_id: m[1],
      // X's own embed document — the same one its official widgets.js loads.
      // Loaded directly so no third-party script runs on our page, and `dnt`
      // leaves X's tracking off.
      embed_url: `https://platform.twitter.com/embed/Tweet.html?id=${m[1]}&dnt=true&theme=dark`,
      thumbnail_url: null,
      url: url.toString(),
    };
  }

  // YouTube: Shorts, youtu.be short links and watch links all resolve to an id.
  if (url.hostname.toLowerCase().replace(/^(www|m)\./, "") === "youtu.be") {
    const id = path.replace(/^\//, "");
    return /^[A-Za-z0-9_-]{6,}$/.test(id) ? { ...youtubeEmbed(id), url: url.toString() } : null;
  }
  const shortMatch = path.match(/\/(?:shorts|embed)\/([A-Za-z0-9_-]{6,})/);
  const id = shortMatch ? shortMatch[1] : (url.searchParams.get("v") || "");
  if (!/^[A-Za-z0-9_-]{6,}$/.test(id)) return null;
  return { ...youtubeEmbed(id), url: url.toString() };
}

/** Platform labels used in admin review and member-facing copy. */
export const REEL_PLATFORM_LABELS: Record<string, string> = {
  tiktok: "TikTok",
  instagram: "Instagram Reels",
  youtube: "YouTube Shorts",
  facebook: "Facebook",
  x: "X",
};

/**
 * Premium is derived from the profile's own entitlement flags — never from a
 * client claim. Pinning itself is still verified against the real entitlement
 * record inside manageReels.
 */
export function creatorIsPremium(profile: any): boolean {
  if (!profile) return false;
  return (
    profile.is_pro === true ||
    profile.membership_comped === true ||
    profile.subscription_status === "active" ||
    (!!profile.subscription_plan && profile.subscription_plan !== "free")
  );
}

/** Reels feed gate, driven entirely by the existing ShortsConfig record. */
export function reelGates(config: any, user: any): { live: boolean; reason: string | null } {
  const isAdmin = user?.role === "admin";
  if (!config?.shorts_enabled) return { live: false, reason: "reels_disabled" };
  if (!config?.public_launch_enabled && !isAdmin) return { live: false, reason: "limited_testing" };
  return { live: true, reason: null };
}

/**
 * Feed eligibility, and the exact reason when it fails.
 *
 * Two different permissions meet here, and they are deliberately NOT the same:
 *
 *  - In-app discovery (the BaddieVibes feed) needs the page to be genuinely
 *    public — including inside its own scheduled window, so a profile that
 *    hides on a date leaves the feed when that date arrives.
 *  - Crawler indexing (`allow_search_indexing`) is a separate consent that
 *    governs search engines only. It is never a condition for a member to
 *    submit their own public vibe to the in-app feed, and this function never
 *    reads or writes it.
 */
export function feedEligibility(profile: any): { eligible: boolean; reason: string | null } {
  if (!profile) return { eligible: false, reason: "profile_not_found" };
  if (effectiveProfileVisibility(profile) !== "public") return { eligible: false, reason: "profile_not_public" };
  if (profile.is_age_restricted || profile.adults_only) return { eligible: false, reason: "profile_age_restricted" };
  return { eligible: true, reason: null };
}

/** A profile only contributes to the public feed when it is genuinely public. */
export function profileIsFeedEligible(profile: any): boolean {
  return feedEligibility(profile).eligible;
}

/**
 * The separate crawler consent: a public, non-18+ page whose owner has opted
 * into search engines. Read-only — nothing here toggles it.
 */
export function profileAllowsIndexing(profile: any): boolean {
  return profileIsFeedEligible(profile) && profile?.allow_search_indexing === true;
}

/**
 * The visitor gate for one reel: whether someone signed out may see this vibe's
 * page and its metadata at all. One rule, shared by the share page and the
 * server-rendered link card, so a link preview can never be told more than the
 * page itself shows.
 */
export function isPubliclyShareableReel(link: any, profile: any): boolean {
  if (!link) return false;
  if (link.category !== REEL_CATEGORY) return false;
  if (link.reel_status !== REEL_STATUS_PUBLISHED) return false;
  if (link.enabled === false) return false;
  if (link.access_level !== "public" || link.is_18_plus === true || link.is_example === true) return false;
  // Visitor crawler surfaces keep the indexing requirement exactly as before:
  // a page whose owner has not opted into search engines stays out of them, so
  // no noindex/canonical policy moves. In-app feed eligibility is separate.
  return profileAllowsIndexing(profile);
}

/**
 * The viewer gate for one reel: whether someone who opens the reel's own link
 * may see and play it. The link rules are the same; the profile rule is the
 * feed's, because a reel already in the public feed must open for the people it
 * is shared with. Crawler indexing consent governs search engines only and is
 * never a condition for a member to share their own public reel; the share page
 * itself stays noindex.
 */
export function isShareableReel(link: any, profile: any): boolean {
  if (!link) return false;
  if (link.category !== REEL_CATEGORY) return false;
  if (link.reel_status !== REEL_STATUS_PUBLISHED) return false;
  if (link.enabled === false) return false;
  if (link.access_level !== "public" || link.is_18_plus === true || link.is_example === true) return false;
  return profileIsFeedEligible(profile);
}

// ── What can actually play ──────────────────────────────────────────────────
//
// One rule, shared by the feed, the member's own panel and the viewer, so none
// of them can disagree about whether an entry has a real video behind it. A
// published entry with no playable source is never presented as a working reel;
// the stored record is left untouched for its owner and for admin diagnosis.

export const REEL_MEDIA_READY = "ready";
export const REEL_MEDIA_PROCESSING = "processing";
export const REEL_MEDIA_FAILED = "failed";
export const REEL_MEDIA_UNPLAYABLE = "unplayable";

const MUX_PLAYER_HOST = "player.mux.com";
const DIRECT_VIDEO_PATTERN = /\.(mp4|mov|m4v|webm|ogv|ogg)$/i;

/**
 * Legacy native rows stored the Mux player URL in `url`; the playback id is the
 * only thing that plays, so it is recovered from that URL rather than trusted.
 */
function playbackIdFromPlayerUrl(raw: any): string | null {
  try {
    const url = new URL(String(raw || "").trim());
    if (url.hostname.toLowerCase() !== MUX_PLAYER_HOST) return null;
    const id = url.pathname.replace(/^\/+/, "").split("/")[0];
    return /^[A-Za-z0-9_-]{6,}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

/** A direct video file — never a player page, an embed page or a website. */
export function isDirectVideoUrl(raw: any): boolean {
  try {
    const url = new URL(String(raw || "").trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    return DIRECT_VIDEO_PATTERN.test(url.pathname);
  } catch {
    return false;
  }
}

export type ReelPlayback = {
  kind: "mux" | "file" | "embed" | "none";
  playback_id: string | null;
  file_url: string | null;
  embed_url: string | null;
  external_url: string | null;
  platform: string | null;
  orientation: string;
};

export const REEL_ORIENTATION_PORTRAIT = "portrait";
export const REEL_ORIENTATION_LANDSCAPE = "landscape";

export function emptyReelPlayback(): ReelPlayback {
  return {
    kind: "none",
    playback_id: null,
    file_url: null,
    embed_url: null,
    external_url: null,
    platform: null,
    orientation: REEL_ORIENTATION_PORTRAIT,
  };
}

/**
 * The shape a player should take, decided only by what the stored record says.
 * A TikTok, Instagram or Facebook reel and a YouTube `/shorts/` link are
 * vertical; every other YouTube or Facebook link is an ordinary landscape video,
 * which is that provider's own default rather than an assumption about the file.
 * An X post shows in X's own landscape card. An uploaded video keeps the
 * vertical feed frame.
 */
export function reelOrientation(link: any): string {
  if (!link) return REEL_ORIENTATION_PORTRAIT;
  if (link.reel_source === REEL_SOURCE_UPLOAD) return REEL_ORIENTATION_PORTRAIT;
  const platform = link.reel_platform || detectReel(link.url)?.platform || null;
  if (platform === "youtube") {
    return /\/shorts\//i.test(String(link.url || "")) ? REEL_ORIENTATION_PORTRAIT : REEL_ORIENTATION_LANDSCAPE;
  }
  if (platform === "facebook") {
    return /\/reel\//i.test(String(link.url || "")) ? REEL_ORIENTATION_PORTRAIT : REEL_ORIENTATION_LANDSCAPE;
  }
  if (platform === "x") return REEL_ORIENTATION_LANDSCAPE;
  return REEL_ORIENTATION_PORTRAIT;
}

/**
 * Resolves the real playback source from what is stored. An uploaded entry only
 * plays through its Mux playback id (or a direct file); an image-only entry, or
 * one whose processing never finished, resolves to "none" — never to a guess.
 */
export function reelPlayback(link: any): ReelPlayback {
  const none = { ...emptyReelPlayback(), orientation: reelOrientation(link) };
  if (!link) return none;

  const native = link.reel_source === REEL_SOURCE_UPLOAD;
  const playbackId =
    String(link.mux_playback_id || link.playback_id || "").trim() || playbackIdFromPlayerUrl(link.url) || "";

  if (native) {
    if (playbackId) return { ...none, kind: "mux", playback_id: playbackId };
    if (isDirectVideoUrl(link.url)) return { ...none, kind: "file", file_url: String(link.url) };
    return none;
  }

  const detected = detectReel(link.url);
  // Old TikTok rows save a full post card. Resolve the responsive video player
  // at read time instead; no migration or resubmission is needed.
  const embed = detected?.platform === "tiktok"
    ? detected.embed_url
    : String(link.reel_embed_url || "").trim() || detected?.embed_url || "";
  const platform = link.reel_platform || detected?.platform || null;
  if (embed) {
    return { ...none, kind: "embed", embed_url: embed, external_url: link.url ? String(link.url) : null, platform };
  }
  if (isDirectVideoUrl(link.url)) return { ...none, kind: "file", file_url: String(link.url) };
  return none;
}

/** True only when a real source can play this entry right now. */
export function reelIsPlayable(link: any): boolean {
  const playback = reelPlayback(link);
  if (playback.kind === "none") return false;
  if (playback.kind !== "mux") return true;
  // A stored public playback id with no stage recorded is still a real source.
  const stage = String(link?.mux_asset_state || "");
  return stage === "" || stage === REEL_MEDIA_READY;
}

/**
 * The public feed's stricter rule: a card is only served when the stored record
 * carries a real playable source — a Mux playback id (asset ready or unstated)
 * or a platform embed URL. A bare direct-file URL, an image-only row or a
 * half-finished upload has neither, so no card is ever built for it.
 */
export function reelHasRenderableMedia(link: any): boolean {
  if (!link) return false;
  const playbackId =
    String(link.mux_playback_id || '').trim() || playbackIdFromPlayerUrl(link.url) || '';
  if (playbackId) {
    const stage = String(link.mux_asset_state || '');
    if (stage === '' || stage === REEL_MEDIA_READY) return true;
  }
  return !!(String(link.reel_embed_url || '').trim() || detectReel(link.url)?.embed_url);
}

/** The poster a card can show: the stored one first, then the provider's own still. */
export function reelPosterUrl(link: any): string | null {
  if (!link) return null;
  if (link.reel_thumbnail) return String(link.reel_thumbnail);
  const playbackId =
    String(link.mux_playback_id || '').trim() || playbackIdFromPlayerUrl(link.url) || '';
  if (playbackId) return `https://image.mux.com/${playbackId}/thumbnail.jpg`;
  if (String(link.reel_platform || '') === 'youtube' && link.reel_video_id) {
    return `https://i.ytimg.com/vi/${link.reel_video_id}/hqdefault.jpg`;
  }
  return null;
}

/** ready | processing | failed | unplayable — derived from stored state only. */
export function reelMediaState(link: any): string {
  const stage = String(link?.mux_asset_state || "");
  if (stage === "error") return REEL_MEDIA_FAILED;
  if (reelIsPlayable(link)) return REEL_MEDIA_READY;
  if (stage === "uploading" || stage === "processing") return REEL_MEDIA_PROCESSING;
  return REEL_MEDIA_UNPLAYABLE;
}

export function publicReelFilter(theme: string | null = null) {
  return {
    category: REEL_CATEGORY,
    reel_status: REEL_STATUS_PUBLISHED,
    enabled: true,
    access_level: "public",
    is_18_plus: { $ne: true },
    profile_visibility: "public",
    profile_is_age_restricted: { $ne: true },
    is_example: { $ne: true },
    ...(theme ? { subtitle: theme } : {}),
  };
}

/** Presentation-only projection for a feed card. No contact or private data. */
import { publicMemberLocation } from './memberLocation.ts';
export function toFeedReel(link: any, profile: any, viewCount = 0) {
  const premium = creatorIsPremium(profile);
  return {
    id: link.id,
    title: link.label || "Untitled vibe",
    caption: link.description || "",
    hashtags: Array.from(new Set((String(link.description || "").match(/#[a-z0-9_]{2,50}/gi) || []).map((tag) => tag.toLowerCase()))).slice(0, 8),
    url: link.url,
    platform: link.reel_platform || null,
    embed_url: link.reel_embed_url || null,
    thumbnail: reelPosterUrl(link),
    source: link.reel_source || REEL_SOURCE_EMBED,
    mux_playback_id: link.mux_playback_id || null,
    // The viewer plays from this normalized source, so no surface has to
    // re-derive what a stored entry can play from.
    media_state: reelMediaState(link),
    playback: reelPlayback(link),
    is_example: !!link.is_example,
    pinned: !!link.reel_pinned,
    featured: premium && !!link.reel_pinned,
    tap_count: Number(link.reel_tap_count || 0),
    share_count: Number(link.reel_share_count || 0),
    view_count: Math.max(0, Number(viewCount || 0)),
    theme: REEL_THEMES.includes(link.subtitle) ? link.subtitle : "lifestyle",
    created_date: link.created_date,
    creator: {
      ...publicMemberLocation(profile),
      profile_id: profile?.id || link.profile_id || null,
      username: profile?.username || null,
      display_name: profile?.display_name || null,
      photo_url: profile?.photo_url || null,
      theme_color: profile?.theme_color || null,
      verified: !!profile?.verified,
      premium,
    },
  };
}

/**
 * Real view counts for a set of reels. A view is one de-duplicated play event
 * per viewer (the same rows trending aggregates), so the number is people who
 * actually watched rather than feed impressions. Returns a Map keyed by reel id;
 * a reel nobody has played simply has no entry, and an unavailable aggregate
 * degrades to no counts rather than breaking the feed.
 */
export async function reelViewCounts(base44: any, ids: string[]) {
  const counts = new Map<string, number>();
  const unique = Array.from(new Set((ids || []).map((id) => String(id || '')).filter(Boolean))).slice(0, 100);
  if (!unique.length) return counts;
  try {
    const agg: any = await base44.asServiceRole.entities.ShortViewEvent.aggregate({
      query: { short_id: { $in: unique }, event_type: 'play' },
      groupBy: 'short_id',
    });
    for (const row of agg?.rows || []) {
      const id = String(row.short_id || '');
      if (id) counts.set(id, Math.max(0, Number(row.count || 0)));
    }
  } catch {
    counts.clear();
  }
  return counts;
}