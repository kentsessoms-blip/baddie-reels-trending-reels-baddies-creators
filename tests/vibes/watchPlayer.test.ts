import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  reelPlayback,
  reelOrientation,
  REEL_ORIENTATION_LANDSCAPE,
  REEL_ORIENTATION_PORTRAIT,
} from "../../base44/shared/reels.ts";

// Static contract tests for the shared Watch Vibe player and for how a stored
// upload is recognised by the review queue.
//
// Source/style inspection only: these read the real modules, the real stylesheet
// and the real handler source. They cannot prove paint, provider behaviour or
// anything about a physical phone — only that the rules that govern them are the
// ones this repair intends, and stay that way.

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const block = (source: string, selector: string) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = source.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));
  return match ? match[1] : "";
};

const css = read("src/components/vibes/feed/VibesFeed.css");
const player = read("src/components/vibes/feed/VibeWatchPlayer.jsx");
const actionSheet = read("src/components/vibes/feed/VibesActionSheet.jsx");
const adminReels = read("base44/functions/adminReels/entry.ts");
const queue = read("src/components/admin/AdminReelsQueue.jsx");
const clientReels = read("src/lib/reels.js");

// ── Fixtures: stored rows exactly as the pipeline saves them ────────────────
const tiktok = {
  id: "t1",
  category: "reel",
  reel_source: "embed",
  reel_platform: "tiktok",
  reel_video_id: "7412345678901234567",
  reel_embed_url: "https://www.tiktok.com/embed/v2/7412345678901234567",
  url: "https://www.tiktok.com/@baddie/video/7412345678901234567",
};
const youtubeShort = {
  id: "y1",
  category: "reel",
  reel_source: "embed",
  reel_platform: "youtube",
  reel_video_id: "abc123XYZ09",
  reel_embed_url: "https://www.youtube.com/embed/abc123XYZ09",
  url: "https://www.youtube.com/shorts/abc123XYZ09",
};
const youtubeWatch = { ...youtubeShort, id: "y2", url: "https://www.youtube.com/watch?v=abc123XYZ09" };
const youtubeShortLink = { ...youtubeShort, id: "y3", url: "https://youtu.be/abc123XYZ09" };
const instagram = {
  id: "i1",
  category: "reel",
  reel_source: "embed",
  reel_platform: "instagram",
  reel_video_id: "CxYzAbCdEfG",
  reel_embed_url: "https://www.instagram.com/reel/CxYzAbCdEfG/embed/",
  url: "https://www.instagram.com/reel/CxYzAbCdEfG/",
};
const phoneUpload = {
  id: "u1",
  category: "reel",
  label: "baddievibe-1792931469996",
  reel_source: "upload",
  mux_upload_id: "up_1",
  mux_asset_id: "as_1",
  mux_playback_id: "pb_ready",
  mux_asset_state: "ready",
  url: "https://player.mux.com/pb_ready",
};

describe("player shape: vertical clips vs a landscape YouTube video", () => {
  it("keeps TikTok, Instagram reels, YouTube Shorts and phone uploads vertical", () => {
    for (const reel of [tiktok, instagram, youtubeShort, phoneUpload]) {
      expect(reelOrientation(reel), reel.id).toBe(REEL_ORIENTATION_PORTRAIT);
    }
  });

  it("treats an ordinary YouTube link as the landscape video it is", () => {
    expect(reelOrientation(youtubeWatch)).toBe(REEL_ORIENTATION_LANDSCAPE);
    // youtu.be is a short link to the same ordinary landscape video, not a Short.
    expect(reelOrientation(youtubeShortLink)).toBe(REEL_ORIENTATION_LANDSCAPE);
  });

  it("carries the shape in the normalized playback, so no surface has to guess", () => {
    expect(reelPlayback(tiktok)).toMatchObject({ kind: "embed", orientation: "portrait" });
    expect(reelPlayback(youtubeWatch)).toMatchObject({ kind: "embed", orientation: "landscape" });
    expect(reelPlayback(youtubeShort)).toMatchObject({ kind: "embed", orientation: "portrait" });
    expect(reelPlayback(phoneUpload)).toMatchObject({ kind: "mux", playback_id: "pb_ready", orientation: "portrait" });
    expect(reelPlayback(null).orientation).toBe("portrait");
  });

  it("decides the shape from the stored record, never from a client claim", () => {
    // A row that claims tiktok but stores an ordinary YouTube link is read from
    // the link itself.
    const mismatched = { ...youtubeWatch, reel_platform: null };
    expect(reelOrientation(mismatched)).toBe(REEL_ORIENTATION_LANDSCAPE);
  });
});

describe("watch frame geometry: width-driven, provider minimum respected", () => {
  it("no longer sizes the frame by height, which is what made it ~258px wide", () => {
    const frame = block(css, ".vf-watch-frame");
    expect(frame).toContain("width:100%");
    expect(frame).toContain("overflow:hidden");
    expect(frame).not.toContain("height:min(52dvh,460px)");
    expect(frame).not.toContain("width:auto");
  });

  it("takes the exact shape of the source instead of one fixed portrait box", () => {
    const portrait = block(css, ".vf-watch-frame-portrait");
    const landscape = block(css, ".vf-watch-frame-landscape");
    expect(portrait).toContain("aspect-ratio:9/16");
    expect(landscape).toContain("aspect-ratio:16/9");
    // No max-height clamp anywhere on the frame: clamping the height of a
    // width-driven box squeezed a 9:16 embed into a ~0.64 box on a phone, so the
    // provider drew its own controls outside the video area.
    expect(portrait).not.toContain("max-height");
    expect(landscape).not.toContain("max-height");
    // The width is derived from the height the sheet itself can give the player
    // (97dvh, minus its own chrome) — measured against the sheet's cap, not the
    // raw viewport, so the two cannot disagree and push the modal into scrolling.
    expect(block(css, ".vf-watch-frame")).toContain("--vf-frame-w:max(330px, min(360px, calc((97dvh - 210px) * 9 / 16)))");
    expect(portrait).toContain("max-width:var(--vf-frame-w)");
    expect(landscape).toContain("calc((97dvh - 210px) * 16 / 9)");
    expect(block(css, ".vf-sheet.vf-watch-sheet")).toContain("max-height:97dvh");
    // Never narrower than the provider's own minimum embed width: TikTok's is
    // ~325px and Instagram's own stylesheet sets 326px, so the floor clears both
    // and the player can never overflow into a scrollbar of its own.
    expect(Number(portrait.match(/min-width:min\((\d+)px/)?.[1])).toBeGreaterThanOrEqual(326);
  });

  it("keeps the player inside one screen instead of scrolling inside the modal", () => {
    const sheet = block(css, ".vf-sheet.vf-watch-sheet");
    expect(Number(sheet.match(/max-height:(\d+)dvh/)?.[1])).toBeGreaterThanOrEqual(92);
    expect(sheet).toContain("overscroll-behavior:contain");
    // Phone chrome is trimmed so the frame's stated budget is real.
    const phone = css.slice(css.indexOf("@media (max-width:640px)"), css.indexOf("@media (max-width:420px)"));
    expect(phone).toContain(".vf-sheet.vf-watch-sheet > h2");
    expect(phone).toContain(".vf-sheet.vf-watch-sheet .vf-watch-btn");
  });

  it("gives the embedded player the provider's minimum width on a narrow phone", () => {
    expect(css).toContain(".vf-sheet.vf-watch-sheet");
    const narrow = css.slice(css.indexOf("@media (max-width:420px)"));
    const rule = block(narrow, ".vf-sheet.vf-watch-sheet");
    const padding = Number(rule.match(/padding-left:(\d+)px/)?.[1]);
    expect(padding).toBeLessThan(24);
    // 360 - 2*padding must clear TikTok's ~325px minimum.
    expect(360 - padding * 2).toBeGreaterThanOrEqual(325);
  });

  it("keeps the iframe inside the frame with no second scroll container of its own", () => {
    const embed = block(css, ".vf-watch-embed");
    expect(embed).toContain("display:block");
    expect(embed).toContain("width:100%");
    expect(embed).toContain("height:100%");
    expect(embed).not.toContain("overflow:auto");
    expect(block(css, ".vf-watch-frame")).toContain("overflow:hidden");
    // The whole video stays visible, never cropped.
    expect(block(css, ".vf-watch-video")).toContain("object-fit:contain");
  });

  it("applies the shape in the viewer for every kind of source", () => {
    expect(player).toContain('vf-watch-frame-${playback.orientation === "landscape" ? "landscape" : "portrait"}');
    expect(player.match(/className=\{frameClass\}/g)?.length).toBe(3); // mux, file, embed
    expect(player).not.toContain('className="vf-watch-frame"');
    expect(actionSheet).toContain('kind === "watch" ? "vf-sheet vf-watch-sheet" : "vf-sheet"');
  });

  it("keeps every escape route reachable next to the player", () => {
    expect(player).toContain("Reload video");
    expect(player).toContain("Open on {label}");
    expect(player).toContain('target="_blank"');
    expect(player).toContain("If the player doesn't load here, open it on {label}.");
    // Honest about a source that is not there yet, and never a promise of sound.
    expect(player).toContain("still processing");
    expect(player).toContain("No video on this item");
    expect(player).not.toContain("autoplay with sound");
  });

  it("uses only provider-supported embed endpoints and parameters", () => {
    expect(clientReels).toContain("https://www.tiktok.com/player/v1/");
    expect(clientReels).toContain("https://www.instagram.com/reel/");
    expect(clientReels).toContain("https://www.youtube.com/embed/");
    expect(clientReels).toContain('parsed.searchParams.set("rel", "0")');
    expect(clientReels).toContain('parsed.searchParams.set("playsinline", "1")');
    // No scraping or embedding bypass: nothing fetches the page behind the player.
    expect(player).not.toContain("fetch(");
    expect(clientReels).not.toContain("proxy");
  });
});

describe("a phone upload is never routed through link-only validation", () => {
  it("approves an upload from its own playable source, not from a platform link", () => {
    const approve = adminReels.slice(adminReels.indexOf("if (action === 'approve'"));
    const uploadBranch = approve.slice(approve.indexOf("reel.reel_source === REEL_SOURCE_UPLOAD"));
    expect(uploadBranch).toContain("reelIsPlayable(reel)");
    expect(uploadBranch).toContain("error: 'video_not_ready'");
    expect(uploadBranch).toContain("reelMediaState(reel)");
    // The link check survives, but only for the rows that really are links.
    expect(approve.indexOf("reel.reel_source === REEL_SOURCE_UPLOAD")).toBeLessThan(approve.indexOf("!detectReel(reel.url)"));
  });

  it("reports the real state instead of the misleading link error", () => {
    expect(adminReels).toContain("media_state: reelMediaState(link)");
    expect(adminReels).toContain("playable: reelIsPlayable(link)");
  });

  it("names an ordinary YouTube video for what it is, not as a Short", () => {
    expect(adminReels).toContain("const orientation = reelOrientation(link);");
    expect(adminReels).toContain("link.reel_platform === 'youtube' && orientation === REEL_ORIENTATION_LANDSCAPE");
    expect(adminReels).toContain("? 'YouTube'");
  });

  it("never calls an upload a platform video in the queue", () => {
    expect(adminReels).toContain("? 'BaddieVibes upload'");
    expect(adminReels).toContain("platform: upload ? 'upload'");
    expect(queue).toContain("BaddieVibes upload · ");
    expect(queue).toContain('reel.source === "upload"');
    // A moderator sees the real reason, not a bare error code.
    expect(queue).toContain("ACTION_ERRORS[res.error]");
    expect(queue).toContain("unsupported_reel_link:");
    expect(queue).toContain("video_not_ready:");
    expect(queue).toContain("Nothing needs to be uploaded again");
    expect(queue).not.toContain("setError(res.error)");
  });

  it("still decides every upload by hand and records the decision", () => {
    expect(adminReels).toContain("logAction");
    expect(adminReels).toContain("ShortModerationLog.create");
    // Nothing here auto-publishes a held video: the only publish is the explicit
    // approve action, which still records who reviewed it and when.
    expect(adminReels).toContain("reel_reviewed_by: user.id");
    expect(queue).not.toContain("autoApprove");
  });
});

describe("Instagram cards, and Facebook and X as embed sources", () => {
  const facebookReel = { reel_source: "embed", reel_platform: "facebook", url: "https://www.facebook.com/reel/123456789012345/" };
  const facebookVideo = { reel_source: "embed", reel_platform: "facebook", url: "https://www.facebook.com/baddie/videos/123456789012345/" };
  const xPost = { reel_source: "embed", reel_platform: "x", url: "https://x.com/baddie/status/1234567890123456789" };

  it("reads a Facebook reel, a Facebook video and an X post from the link itself", () => {
    expect(reelPlayback(facebookReel).platform).toBe("facebook");
    expect(reelPlayback(facebookVideo).platform).toBe("facebook");
    expect(reelPlayback(xPost).platform).toBe("x");
    // The other spellings people actually paste.
    expect(reelPlayback({ reel_source: "embed", url: "https://www.facebook.com/watch/?v=123456789012345" }).platform).toBe("facebook");
    expect(reelPlayback({ reel_source: "embed", url: "https://twitter.com/baddie/status/1234567890123456789" }).platform).toBe("x");
  });

  it("plays a Facebook video through Facebook's own video plugin, at the public video URL", () => {
    const playback = reelPlayback(facebookVideo);
    expect(playback.kind).toBe("embed");
    expect(playback.embed_url).toContain("https://www.facebook.com/plugins/video.php?href=");
    expect(decodeURIComponent(String(playback.embed_url))).toContain("https://www.facebook.com/baddie/videos/123456789012345");
    expect(playback.orientation).toBe(REEL_ORIENTATION_LANDSCAPE);
  });

  it("keeps a Facebook reel vertical", () => {
    expect(reelOrientation(facebookReel)).toBe(REEL_ORIENTATION_PORTRAIT);
    expect(String(reelPlayback(facebookReel).embed_url)).toContain("facebook.com%2Freel%2F123456789012345");
  });

  it("plays an X post through X's own embed document, with X's tracking off", () => {
    const playback = reelPlayback(xPost);
    expect(playback.kind).toBe("embed");
    expect(playback.embed_url).toContain("https://platform.twitter.com/embed/Tweet.html?id=1234567890123456789");
    expect(playback.embed_url).toContain("dnt=true");
    expect(playback.orientation).toBe(REEL_ORIENTATION_LANDSCAPE);
  });

  it("gives a post-style embed a card frame with room for the provider's own chrome", () => {
    expect(player).toContain('playback.platform === "instagram"');
    expect(player).toContain("vf-watch-frame-card");
    // The media at its own ratio, then the provider's header, caption and action
    // row — never a media-only box that leaves that chrome to scroll inside the
    // iframe, which is what made Instagram scroll on a phone.
    const card = block(css, ".vf-watch-frame-card");
    expect(card).toContain("height:calc(var(--vf-frame-w) * var(--vf-card-media) + var(--vf-card-chrome))");
    expect(block(css, ".vf-watch-frame-instagram")).toContain("--vf-card-media:1.7778");
    expect(block(css, ".vf-watch-frame-instagram-square")).toContain("--vf-card-media:1;");
    expect(block(css, ".vf-watch-frame-x")).toContain("--vf-card-media:0.5625");
  });

  it("mirrors the same platforms and the same provider endpoints in the client", () => {
    expect(clientReels).toContain("facebook.com/plugins/video.php?href=");
    expect(clientReels).toContain("platform.twitter.com/embed/Tweet.html?id=");
    expect(clientReels).toContain('facebook: { label: "Facebook"');
    expect(clientReels).toContain('x: { label: "X"');
    expect(clientReels).toContain("TikTok, Instagram, YouTube, Facebook or X");
  });
});