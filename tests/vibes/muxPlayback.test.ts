import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { muxHlsUrl } from "../../src/lib/muxPlayback.js";

// BaddieVibes mobile playback. These read the shipped sources, so the mobile
// player cannot quietly go back to a third-party iframe whose tap surface only
// works after a postMessage handshake, or start inventing a rendition that the
// stored asset does not have.

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

const PLAYBACK_ID = "yA01ug66H2MoRyGXTXnc25CqckU00NlPWdPxfOhpC4pCs";

describe("the HLS source of an uploaded vibe", () => {
  it("is the public stream URL for the stored playback id", () => {
    expect(muxHlsUrl(PLAYBACK_ID)).toBe(`https://stream.mux.com/${PLAYBACK_ID}.m3u8`);
  });

  it("is never guessed from anything but a real playback id", () => {
    expect(muxHlsUrl("")).toBeNull();
    expect(muxHlsUrl("nope")).toBeNull();
    expect(muxHlsUrl(null)).toBeNull();
    expect(muxHlsUrl(`../../${PLAYBACK_ID}`)).toBeNull();
  });
});

describe("the in-document player", () => {
  const player = read("src/components/vibes/feed/MuxHlsVideo.jsx");

  it("mounts a real, inline, muted, looping video element", () => {
    expect(player).toContain("<video");
    expect(player).toContain("playsInline");
    expect(player).toContain("muted={muted}");
    expect(player).toContain("loop");
    expect(player).toContain("poster={muxThumbnailUrl(playbackId) || undefined}");
  });

  it("uses native HLS where it exists and hls.js where it does not", () => {
    expect(player).toContain("supportsNativeHls(el)");
    expect(player).toContain("Hls.isSupported()");
    expect(player).toContain("new Hls({ capLevelToPlayerSize: true })");
  });

  it("tears the previous player down, so scrolling never doubles audio", () => {
    expect(player).toContain("instance.destroy()");
    expect(player).toContain('el.removeAttribute("src")');
  });

  it("offers a direct tap when autoplay is refused, and never a blank panel", () => {
    expect(player).toContain("if (ready) setNeedsTap(true)");
    expect(player).toContain('className="vf-play-surface" onClick={start}');
    expect(player).toContain('className="vf-video-state"');
    expect(player).toContain("Retry video");
  });

  it("never fabricates a file rendition", () => {
    expect(player).not.toMatch(/mp4_url|\.mp4/);
    expect(read("src/lib/muxPlayback.js")).not.toMatch(/mp4_url|\.mp4/);
  });
});

describe("the direct-file player used by the feed", () => {
  const player = read("src/components/vibes/feed/Html5VibeVideo.jsx");

  it("stays muted, inline and looping, and asks for a tap only when refused", () => {
    expect(player).toContain("playsInline");
    expect(player).toContain("muted={muted}");
    expect(player).toContain("loop");
    expect(player).toContain("started.catch(() => setNeedsTap(true))");
  });

  it("shows loading and a retry instead of a still frame with no explanation", () => {
    expect(player).toContain('className="vf-video-state"');
    expect(player).toContain("Retry video");
    expect(player).toContain("onError={() => setFailed(true)}");
  });
});

describe("player wiring", () => {
  it("chooses the in-document player first and keeps the Mux iframe as the fallback", () => {
    const select = read("src/components/vibes/feed/MuxFeedVideo.jsx");
    expect(select).toContain("if (canPlayHls())");
    expect(select).toContain("<MuxHlsVideo");
    expect(select).toContain("<MuxPlayerEmbed");
    expect(read("src/components/vibes/feed/MuxPlayerEmbed.jsx")).toContain("https://player.mux.com/");
  });

  it("the feed, the watch viewer and the profile/preview modal all resolve to it", () => {
    expect(read("src/components/vibes/feed/VibesFeedCard.jsx")).toContain("MuxFeedVideo");
    expect(read("src/components/vibes/feed/VibeWatchPlayer.jsx")).toContain("MuxFeedVideo");
    // The modal no longer resolves the media itself — re-deriving it locally is
    // what sent a direct-file upload down the Mux "still processing" path. It
    // renders the shared player, so MuxHlsVideo and canPlayHls reach it through
    // VibeWatchPlayer → MuxFeedVideo, which the case above asserts.
    const modal = read("src/components/reels/ReelEmbedModal.jsx");
    expect(modal).toContain("<VibeWatchPlayer vibe={reel} />");
    expect(modal).not.toContain("canPlayHls()");
  });
});