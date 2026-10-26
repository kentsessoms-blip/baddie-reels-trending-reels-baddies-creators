import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  reelPlayback,
  reelIsPlayable,
  reelMediaState,
  toFeedReel,
  feedEligibility,
  profileIsFeedEligible,
  profileAllowsIndexing,
  isPubliclyShareableReel,
  publicReelFilter,
} from "../../base44/shared/reels.ts";

// Fixtures only: these mirror stored BaddieLink rows exactly as the pipeline
// saves them. No network, no provider call, and no real member record is read
// or written by any test here.

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

const publicProfile = {
  id: "prof_1",
  username: "baddie",
  display_name: "Baddie",
  visibility: "public",
  allow_search_indexing: true,
  is_age_restricted: false,
  adults_only: false,
};

// The three seeded entries Kent inspected: an image thumbnail, source "upload",
// and no url, embed url or playback id — not playable videos.
const imageOnly = {
  id: "v1",
  category: "reel",
  label: "Golden hour",
  reel_source: "upload",
  url: null,
  mux_playback_id: null,
  reel_thumbnail: "https://media.example/thumb.jpg",
  reel_status: "published",
};

const readyUpload = {
  id: "v2",
  category: "reel",
  label: "Ready upload",
  reel_source: "upload",
  mux_upload_id: "up_1",
  mux_asset_id: "as_1",
  mux_playback_id: "pb_ready",
  mux_asset_state: "ready",
  url: "https://player.mux.com/pb_ready",
  reel_thumbnail: "https://image.mux.com/pb_ready/thumbnail.jpg",
  reel_status: "published",
};

const processing = {
  id: "v3",
  category: "reel",
  label: "Processing",
  reel_source: "upload",
  mux_upload_id: "up_2",
  mux_asset_state: "processing",
  reel_status: "published",
};

const failed = {
  id: "v4",
  category: "reel",
  label: "Failed",
  reel_source: "upload",
  mux_upload_id: "up_3",
  mux_asset_state: "error",
  reel_status: "published",
};

const external = {
  id: "v5",
  category: "reel",
  label: "External",
  reel_source: "embed",
  reel_platform: "tiktok",
  reel_video_id: "1234567890123",
  reel_embed_url: "https://www.tiktok.com/embed/v2/1234567890123",
  url: "https://www.tiktok.com/@baddie/video/1234567890123",
  reel_status: "published",
};

describe("image-only / no source", () => {
  it("resolves no playback source and is never playable", () => {
    expect(reelPlayback(imageOnly).kind).toBe("none");
    expect(reelIsPlayable(imageOnly)).toBe(false);
    expect(reelMediaState(imageOnly)).toBe("unplayable");
  });

  it("reaches the viewer with an emptied source, so nothing pretends to play", () => {
    const reel = toFeedReel(imageOnly, publicProfile);
    expect(reel.playback.kind).toBe("none");
    expect(reel.playback.playback_id).toBeNull();
    expect(reel.media_state).toBe("unplayable");
  });

  it("is not mistaken for a native video just because its thumbnail exists", () => {
    expect(reelPlayback(imageOnly).file_url).toBeNull();
    expect(reelPlayback(imageOnly).embed_url).toBeNull();
  });
});

describe("ready actual upload", () => {
  it("resolves the stored Mux playback id as the source", () => {
    expect(reelPlayback(readyUpload)).toMatchObject({ kind: "mux", playback_id: "pb_ready" });
    expect(reelIsPlayable(readyUpload)).toBe(true);
    expect(reelMediaState(readyUpload)).toBe("ready");
  });

  it("ships the normalized source to the viewer", () => {
    const reel = toFeedReel(readyUpload, publicProfile);
    expect(reel.playback.playback_id).toBe("pb_ready");
    expect(reel.media_state).toBe("ready");
    expect(reel.creator.username).toBe("baddie");
  });

  it("recovers a playback id from a legacy player URL that has no stage recorded", () => {
    const legacy = { ...readyUpload, mux_playback_id: null, mux_asset_state: undefined };
    expect(reelPlayback(legacy)).toMatchObject({ kind: "mux", playback_id: "pb_ready" });
    expect(reelIsPlayable(legacy)).toBe(true);
  });

  it("never treats the Mux player URL as a video file", () => {
    const legacy = { ...readyUpload, mux_playback_id: null };
    expect(reelPlayback(legacy).kind).not.toBe("file");
  });
});

describe("processing", () => {
  it("has no source yet and says so", () => {
    expect(reelPlayback(processing).kind).toBe("none");
    expect(reelIsPlayable(processing)).toBe(false);
    expect(reelMediaState(processing)).toBe("processing");
  });

  it("is not published to the viewer as a ready reel", () => {
    expect(toFeedReel(processing, publicProfile).media_state).toBe("processing");
    expect(toFeedReel(processing, publicProfile).playback.kind).toBe("none");
  });
});

describe("failed", () => {
  it("reports failed and is never playable", () => {
    expect(reelIsPlayable(failed)).toBe(false);
    expect(reelMediaState(failed)).toBe("failed");
    expect(toFeedReel(failed, publicProfile).media_state).toBe("failed");
  });

  it("stays failed even if a playback id is still on the record", () => {
    expect(reelMediaState({ ...failed, mux_playback_id: "pb_stale" })).toBe("failed");
  });
});

describe("supported external reel", () => {
  it("resolves the platform embed and keeps a labelled external link", () => {
    const playback = reelPlayback(external);
    expect(playback.kind).toBe("embed");
    expect(playback.embed_url).toContain("tiktok.com/player/v1/");
    expect(playback.external_url).toBe(external.url);
    expect(playback.platform).toBe("tiktok");
    expect(reelMediaState(external)).toBe("ready");
  });

  it("derives an embed URL from the stored link when none was saved", () => {
    expect(reelPlayback({ ...external, reel_embed_url: "" }).kind).toBe("embed");
  });

  it("offers no player for a link that is not a supported platform", () => {
    const unsupported = { ...external, reel_embed_url: "", url: "https://example.com/video", reel_platform: null };
    expect(reelPlayback(unsupported).kind).toBe("none");
    expect(reelMediaState(unsupported)).toBe("unplayable");
  });

  it("plays a direct video file through the browser's own player", () => {
    const hosted = { ...external, reel_embed_url: "", reel_platform: null, url: "https://cdn.example.com/a.mp4", reel_source: "embed" };
    expect(reelPlayback(hosted)).toMatchObject({ kind: "file", file_url: "https://cdn.example.com/a.mp4" });
  });
});

describe("private / review-pending entries", () => {
  it("a non-public profile never contributes a feed reel, even with a real video", () => {
    expect(profileIsFeedEligible({ ...publicProfile, visibility: "private" })).toBe(false);
    expect(profileIsFeedEligible({ ...publicProfile, visibility: "paused" })).toBe(false);
    expect(profileIsFeedEligible({ ...publicProfile, is_age_restricted: true })).toBe(false);
    expect(profileIsFeedEligible({ ...publicProfile, adults_only: true })).toBe(false);
    expect(profileIsFeedEligible(null)).toBe(false);
    expect(profileIsFeedEligible(publicProfile)).toBe(true);
  });

  it("a public page reaches the in-app feed whether or not it consents to indexing", () => {
    expect(profileIsFeedEligible({ ...publicProfile, allow_search_indexing: false })).toBe(true);
    expect(profileIsFeedEligible({ ...publicProfile, allow_search_indexing: undefined })).toBe(true);
  });

  it("names the exact gate that blocked a submission, never an SEO setting", () => {
    expect(feedEligibility({ ...publicProfile, visibility: "paused" }).reason).toBe("profile_not_public");
    expect(feedEligibility({ ...publicProfile, visibility: "private" }).reason).toBe("profile_not_public");
    expect(feedEligibility({ ...publicProfile, is_age_restricted: true }).reason).toBe("profile_age_restricted");
    expect(feedEligibility({ ...publicProfile, allow_search_indexing: false })).toEqual({ eligible: true, reason: null });
  });

  it("crawler surfaces still require indexing consent from a public page", () => {
    const published = { ...external, reel_status: "published", enabled: true, access_level: "public" };
    expect(profileAllowsIndexing(publicProfile)).toBe(true);
    expect(profileAllowsIndexing({ ...publicProfile, allow_search_indexing: false })).toBe(false);
    expect(profileAllowsIndexing({ ...publicProfile, visibility: "private" })).toBe(false);
    expect(isPubliclyShareableReel(published, publicProfile)).toBe(true);
    expect(isPubliclyShareableReel(published, { ...publicProfile, allow_search_indexing: false })).toBe(false);
  });

  it("video discovery only ever queries published, public, non-example entries", () => {
    expect(publicReelFilter()).toMatchObject({
      reel_status: "published",
      enabled: true,
      access_level: "public",
      is_example: { $ne: true },
      profile_is_age_restricted: { $ne: true },
    });
  });
});

describe("feed and webhook wiring guards", () => {
  const feed = read("base44/functions/getReelsFeed/entry.ts");
  const hook = read("base44/functions/muxWebhook/entry.ts");
  const check = read("base44/functions/checkVibeAsset/entry.ts");

  it("video discovery is gated on an actual playable source", () => {
    expect(feed).toContain("reelIsPlayable(link)");
    expect(feed).toContain("hidden_unplayable");
  });

  it("hiding an unplayable entry never deletes or rewrites it", () => {
    expect(feed).not.toMatch(/\.delete\(|deleteMany|\.update\(/);
  });

  it("a viewer who is not entitled to an audience gets no playback source at all", () => {
    expect(feed).toContain("playback: emptyReelPlayback()");
  });

  it("neither the feed query nor the submission gate ever asks about indexing consent", () => {
    const manage = read("base44/functions/manageReels/entry.ts");
    expect(feed).not.toContain("allow_search_indexing");
    expect(manage).not.toContain("allow_search_indexing");
    expect(manage).toContain("const feedGate = feedEligibility(profile);");
    expect(manage).toContain("error: feedGate.reason");
  });

  it("the Mux webhook persists a vibe's media state but never its review state", () => {
    const vibeBlock = hook.slice(hook.indexOf("if (reel) {"), hook.indexOf("// ── Baddie Shorts"));
    expect(vibeBlock.length).toBeGreaterThan(0);
    expect(vibeBlock).toContain("mux_playback_id");
    // No assignment to any review field — a comment naming one is not a write.
    expect(vibeBlock).not.toMatch(/reel_status\s*[:=]/);
    expect(vibeBlock).not.toMatch(/reel_submitted_at\s*[:=]/);
    expect(vibeBlock).not.toMatch(/reel_reviewed_by\s*[:=]/);
    expect(vibeBlock).not.toMatch(/reel_reviewed_at\s*[:=]/);
  });

  it("the webhook still validates its signature and absorbs replays", () => {
    expect(hook).toContain("verifyWebhookSignature");
    expect(hook).toContain("event_id: eventId");
    expect(hook).toContain("BaddieShort");
  });

  it("checkVibeAsset re-verifies ownership after its service-role read", () => {
    expect(check).toContain("asServiceRole.entities.BaddieLink.filter");
    expect(check).toContain("reel.created_by_id !== user.id");
  });

  it("checkVibeAsset never deletes a member's asset", () => {
    expect(check).not.toContain("deleteAsset");
  });
});