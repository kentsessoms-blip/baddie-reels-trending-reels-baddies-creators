import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { detectReel, reelPlayback as serverPlayback, toFeedReel } from "../../base44/shared/reels.ts";
vi.mock("@/api/base44Client", () => ({ base44: {} }));
import { reelEmbedUrl, reelPlayback } from "../../src/lib/reels.js";

const id = "7412345678901234567";
const legacy = `https://www.tiktok.com/embed/v2/${id}`;
const player = `https://www.tiktok.com/player/v1/${id}?controls=1&description=0&music_info=0&autoplay=0`;
const stored = { reel_platform: "tiktok", reel_video_id: id, reel_embed_url: legacy, url: `https://www.tiktok.com/@creator/video/${id}`, reel_source: "embed" };

describe("TikTok uses the responsive player, never the scrolling post card", () => {
  it("creates new links with the official video player", () => {
    expect(detectReel(stored.url)?.embed_url).toBe(player);
  });
  it("upgrades existing stored post-card URLs without changing the record", () => {
    expect(serverPlayback(stored).embed_url).toBe(player);
    expect(stored.reel_embed_url).toBe(legacy);
    expect(reelEmbedUrl(stored)).toBe(player);
  });
  it("normalizes public feed projections and old cached playback responses", () => {
    expect(toFeedReel(stored, { username: "creator" }).playback.embed_url).toBe(player);
    const cached = { platform: "tiktok", embed_url: legacy, playback: { kind: "embed", platform: "tiktok", embed_url: legacy } };
    expect(reelPlayback(cached).embed_url).toBe(player);
    expect(reelEmbedUrl(cached)).toBe(player);
  });
  it("handles ID-only profile rows and already-upgraded URLs", () => {
    expect(reelEmbedUrl({ platform: "tiktok", video_id: id })).toBe(player);
    expect(reelEmbedUrl({ embed_url: player })).toBe(player);
  });
  it("never reconstructs playback cleared by audience permissions", () => {
    expect(reelPlayback({ ...stored, playback: { kind: "none", embed_url: null } }).kind).toBe("none");
    expect(reelPlayback({ ...stored, playback: { kind: "none", embed_url: null } }).embed_url).toBeNull();
  });
  it("leaves other providers and non-TikTok hosts untouched", () => {
    const instagram = "https://www.instagram.com/reel/abc123/embed/";
    expect(reelEmbedUrl({ embed_url: instagram })).toBe(instagram);
    const lookalike = `https://not-tiktok.com/embed/v2/${id}`;
    expect(reelEmbedUrl({ embed_url: lookalike })).toBe(lookalike);
  });
  it("removes the obsolete post-card width floor only for TikTok", () => {
    const css = readFileSync("src/components/vibes/feed/VibesFeed.css", "utf8");
    const tiktok = css.match(/\.vf-watch-frame\.vf-watch-frame-tiktok\s*\{([^}]*)\}/)?.[1];
    expect(tiktok).toContain("min-width:0");
    expect(tiktok).toContain("97dvh - 210px");
    expect(css).toContain(".vf-tiktok-modal-frame > iframe { position:absolute; inset:0;");
  });
});