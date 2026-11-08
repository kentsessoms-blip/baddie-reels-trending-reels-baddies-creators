// One rule set for BaddieVibes feed preferences, shared by the endpoint that
// saves them and the feed that applies them, so what a member chose and what
// the feed does with it can never drift apart.

export const FEED_TOPICS = ["lifestyle", "business", "beauty"];
export const FEED_CONTENT_TYPES = ["link", "upload"];
export const MAX_HIDDEN_CREATORS = 100;
export const MAX_HIDDEN_VIBES = 200;
export const MAX_MUTED_TAGS = 40;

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

/** A marked "not interested" vibe is also a real record id. */
export function cleanVibeIds(value: any): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  for (const entry of value) {
    const id = String(entry || "").trim();
    if (RECORD_ID.test(id)) seen.add(id);
    if (seen.size >= MAX_HIDDEN_VIBES) break;
  }
  return Array.from(seen);
}

/** Tags are lowercase words, never free text, so they stay comparable. */
export function cleanTags(value: any): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  for (const entry of value) {
    const tag = String(entry || "").trim().toLowerCase().replace(/^#/, "").replace(/[^a-z0-9_]/g, "");
    if (tag.length >= 2 && tag.length <= 30) seen.add(tag);
    if (seen.size >= MAX_MUTED_TAGS) break;
  }
  return Array.from(seen);
}

export function normalizePreferences(record: any) {
  return {
    topics: cleanList(record?.topics, FEED_TOPICS, 3),
    content_types: cleanList(record?.content_types, FEED_CONTENT_TYPES, 2),
    hidden_creators: cleanCreatorIds(record?.hidden_creators),
    hidden_vibes: cleanVibeIds(record?.hidden_vibes),
    muted_tags: cleanTags(record?.muted_tags),
  };
}

/**
 * The comparable tags of one stored vibe: its own hashtags plus its theme. Used
 * both when a member marks a vibe not interested and when similar vibes are
 * down-ranked for them, so the two always agree.
 */
export function reelTags(link: any): string[] {
  const text = `${link?.label || ""} ${link?.description || ""}`.toLowerCase();
  const tags = (text.match(/#[a-z0-9_]{2,29}/g) || []).map((tag) => tag.slice(1));
  if (link?.subtitle) tags.push(String(link.subtitle).toLowerCase());
  return Array.from(new Set(tags)).slice(0, 6);
}

/** How many of this member's muted tags a vibe carries. */
export function mutedTagHits(link: any, preferences: any): number {
  const muted = preferences?.muted_tags || [];
  if (!muted.length) return 0;
  return reelTags(link).filter((tag) => muted.includes(tag)).length;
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
  // A vibe this member marked not interested is hidden from them — never
  // removed for anyone else, and its creator's record is untouched.
  const hiddenVibes = preferences.hidden_vibes || [];
  if (hiddenVibes.length && hiddenVibes.includes(String(link?.id || ""))) return false;
  const formats = preferences.content_types || [];
  if (formats.length && !formats.includes(reelFeedFormat(link))) return false;
  return true;
}