// Baddie Shorts view mappers + stable share codes — server-side only.
//
// Public views expose only presentation fields. No contact details, no precise
// coordinates, no provider asset ids, no original file URLs, and no privacy
// state from the creator's BaddieLink profile.

import { SHORTS_ORG_ID } from "./shortsConfig.ts";

const CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const CODE_DIGITS = "0123456789";

/** Stable-share-code shape: two letters + four digits (e.g. AB7284). */
export function generateShortCode(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let code = CODE_LETTERS[bytes[0] % CODE_LETTERS.length] + CODE_LETTERS[bytes[1] % CODE_LETTERS.length];
  for (let i = 2; i < 6; i++) code += CODE_DIGITS[bytes[i] % CODE_DIGITS.length];
  return code;
}

export async function reserveShortCode(base44: any): Promise<string> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const code = generateShortCode();
    const existing = await base44.asServiceRole.entities.BaddieShort.filter({ short_code: code }, "-created_date", 1);
    if (!existing.length) return code;
  }
  throw new Error("short_code_allocation_failed");
}

/** Only explicitly published, cleared, public videos are ever feed-eligible. */
export const PUBLISHED_PUBLIC_FILTER = {
  status: "published",
  visibility: "public",
  moderation_cleared: true,
  organization_id: SHORTS_ORG_ID,
};

export function toPublicShort(short: any, profile: any) {
  const creatorUsername = profile?.username || short.creator_username || null;
  return {
    id: short.id,
    short_code: short.short_code,
    caption: short.caption || "",
    hashtags: short.hashtags || [],
    tagged_usernames: short.tagged_usernames || [],
    location_label: short.location_label || null,
    college_name: short.college_name || null,
    college_affiliation_verified: false,
    duration: Number(short.duration || 0),
    aspect_ratio: short.aspect_ratio || "9:16",
    cover_url: short.cover_url || null,
    captions_url: short.captions_url || null,
    published_at: short.published_at || short.created_date,
    comments_enabled: short.comments_enabled !== false,
    creator: {
      user_id: short.creator_user_id,
      profile_id: profile?.gated ? null : profile?.id || short.profile_id || null,
      username: creatorUsername,
      // A privacy-gated profile contributes nothing but its handle; the link
      // still resolves through the profile's own privacy gate.
      display_name: profile?.gated ? null : profile?.display_name || short.creator_display_name || null,
      photo_url: profile?.gated ? null : profile?.photo_url || null,
      verified: profile?.gated ? false : profile?.verified === true,
      profile_gated: !!profile?.gated,
    },
    counts: {
      likes: Number(short.like_count || 0),
      comments: Number(short.comment_count || 0),
      shares: Number(short.share_count || 0),
      saves: Number(short.save_count || 0),
      views: Number(short.play_count || 0),
    },
    playback: {
      playback_id: short.mux_playback_id || null,
      policy: short.mux_playback_policy || "signed",
    },
  };
}

/** Owner/admin pipeline view — includes state the public never sees. */
export function toOwnerShort(short: any) {
  return {
    id: short.id,
    short_code: short.short_code,
    caption: short.caption || "",
    status: short.status,
    visibility: short.visibility,
    failure_reason: short.failure_reason || null,
    duration: Number(short.duration || 0),
    created_date: short.created_date,
    published_at: short.published_at || null,
    comments_enabled: short.comments_enabled !== false,
    moderation_cleared: !!short.moderation_cleared,
    provider_asset_ready: !!short.mux_playback_id,
    counts: {
      likes: Number(short.like_count || 0),
      comments: Number(short.comment_count || 0),
      views: Number(short.play_count || 0),
    },
  };
}

/** Owner/admin moderation view for the admin queue. */
export function toAdminShort(short: any) {
  return {
    ...toOwnerShort(short),
    creator_user_id: short.creator_user_id,
    creator_username: short.creator_username || null,
    reported_count: Number(short.reported_count || 0),
    removal_reason: short.removal_reason || null,
    removed_at: short.removed_at || null,
  };
}