// Server-side poster resolution for the public feed.
//
// A Mux upload or a YouTube link derives its still locally, so nothing is
// fetched there. Only TikTok may need its oEmbed endpoint, so a stored record
// with no thumbnail is asked once (recent records only) and the result is
// cached on the record. A failure is never fatal: the card falls back to a
// branded platform tile.

const OEMBED_TIMEOUT_MS = 4000;
const MAX_OEMBED_FETCHES = 4;
const RECENT_DAYS = 30;

/** A still the provider publishes at a stable, derivable URL. */
function derivedPoster(link: any): string | null {
  const playbackId = String(link?.mux_playback_id || "").trim();
  if (playbackId) return `https://image.mux.com/${playbackId}/thumbnail.jpg`;
  if (String(link?.reel_platform || "") === "youtube" && link?.reel_video_id) {
    return `https://i.ytimg.com/vi/${link.reel_video_id}/hqdefault.jpg`;
  }
  return null;
}

function oembedUrl(link: any): string | null {
  const platform = String(link?.reel_platform || "").toLowerCase();
  const videoId = String(link?.reel_video_id || "").trim();
  if (!videoId) return null;
  if (platform === "tiktok") {
    return `https://www.tiktok.com/oembed?url=${encodeURIComponent(`https://www.tiktok.com/video/${videoId}`)}`;
  }
  if (platform === "youtube") {
    return `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}&format=json`;
  }
  // Instagram, Facebook and X require an app token; those cards use a stored
  // thumbnail or the branded platform tile instead of a guess.
  return null;
}

function isRecent(link: any): boolean {
  const created = new Date(link?.created_date || 0).getTime();
  if (!Number.isFinite(created) || !created) return false;
  return Date.now() - created < RECENT_DAYS * 24 * 3600 * 1000;
}

async function fetchOembedThumbnail(url: string): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), OEMBED_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { accept: "application/json" },
    });
    if (!response.ok) return null;
    const data: any = await response.json().catch(() => null);
    const thumbnail = typeof data?.thumbnail_url === "string" ? data.thumbnail_url.trim() : "";
    return /^https:\/\//i.test(thumbnail) ? thumbnail : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function store(base44: any, link: any, thumbnail: string): Promise<void> {
  link.reel_thumbnail = thumbnail;
  try {
    await base44.asServiceRole.entities.BaddieLink.update(link.id, { reel_thumbnail: thumbnail });
  } catch {
    // A poster is a nicety, never a reason to fail the feed.
  }
}

/**
 * Fills in a missing poster for the reels about to be served, caching what it
 * finds on the record. Mutates the given links so the response carries it too.
 */
export async function ensureReelThumbnails(base44: any, links: any[], cap = MAX_OEMBED_FETCHES): Promise<void> {
  let fetches = 0;
  for (const link of links || []) {
    if (!link || link.reel_thumbnail) continue;
    const derived = derivedPoster(link);
    if (derived) {
      await store(base44, link, derived);
      continue;
    }
    // Skip the network entirely for older rows: nothing will change for them,
    // and the card already has an honest branded fallback.
    if (!isRecent(link)) continue;
    if (fetches >= cap) break;
    const url = oembedUrl(link);
    if (!url) continue;
    fetches += 1;
    const thumbnail = await fetchOembedThumbnail(url);
    if (thumbnail) await store(base44, link, thumbnail);
  }
}