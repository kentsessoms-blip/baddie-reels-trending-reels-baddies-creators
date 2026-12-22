// Select only fully public, playable feed entries already authorized by the server.
// This is presentation filtering, not a replacement for backend access controls.
export function selectPublicReels(feed, username, limit = 6) {
  if (!feed || feed.restricted || feed.error || !Array.isArray(feed.items)) return [];
  const wanted = String(username || "").toLowerCase();
  const seen = new Set();
  return feed.items.filter((reel) => {
    const creator = String(reel?.creator?.username || "").toLowerCase();
    if (!reel?.id || !creator || (wanted && wanted !== creator) || reel.audience !== "public" || reel.access || seen.has(reel.id)) return false;
    seen.add(reel.id);
    return true;
  }).slice(0, limit);
}
export function normalizeClaimHandle(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 30);
}
