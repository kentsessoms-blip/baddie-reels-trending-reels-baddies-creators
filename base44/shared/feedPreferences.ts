// One rule set for BaddieVibes feed preferences, shared by the endpoint that
// saves them and the feed that applies them, so what a member chose and what
// the feed does with it can never drift apart.

export const FEED_TOPICS = ["lifestyle", "business", "beauty"];
export const FEED_CONTENT_TYPES = ["link", "upload"];
export const MAX_HIDDEN_CREATORS = 100;

/** Keeps only known values, de-duplicated and bounded. */
export function cleanList(value: any, allowed: string[], max = 10): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  for (const entry of value) {
    const key = String(entry || "").trim();
    if (allowed.includes(key)) seen.add(key);
    if (seen.size >= max) break;
  }
  return Array.from(seen);
}

// A stored creator is always a real record id; anything else is dropped rather
// than kept, so a malformed value can never break the profile lookup that
// renders the hidden list.
const RECORD_ID = /^[0-9a-f]{24}$/i;

export function cleanCreatorIds(value: any): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  for (const entry of value) {
    const id = String(entry || "").trim();
    if (RECORD_ID.test(id)) seen.add(id);
    if (seen.size >= MAX_HIDDEN_CREATORS) break;
  }
  return Array.from(seen);
}

export function normalizePreferences(record: any) {
  return {
    topics: cleanList(record?.topics, FEED_TOPICS, 3),
    content_types: cleanList(record?.content_types, FEED_CONTENT_TYPES, 2),
    hidden_creators: cleanCreatorIds(record?.hidden_creators),
  };
}

/** The stored format of a reel: an uploaded video or a platform link. */
export function reelFeedFormat(link: any): string {
  return link?.reel_source === "upload" ? "upload" : "link";
}

/**
 * Whether one published reel reaches a viewer under their own preferences.
 * An empty preference list means "no restriction" — never "hide everything".
 */
export function reelMatchesPreferences(link: any, preferences: any): boolean {
  if (!preferences) return true;
  const hidden = preferences.hidden_creators || [];
  if (hidden.length && hidden.includes(String(link?.profile_id || ""))) return false;
  const formats = preferences.content_types || [];
  if (formats.length && !formats.includes(reelFeedFormat(link))) return false;
  return true;
}