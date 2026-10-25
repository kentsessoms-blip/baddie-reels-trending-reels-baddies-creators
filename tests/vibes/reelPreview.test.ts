import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { reelCardHtml } from "../../base44/shared/reelPreview.ts";

// The link card an unfurler (Instagram, TikTok, iMessage, WhatsApp) reads. It is
// a pure string builder, so every rule about which thumbnail and title a shared
// link carries is checked here, without a network call or a real record.

const SHARED_URL = "https://baddielink.me/functions/vibePreview?vibe_id=v1";
const SHARE_PAGE = "https://baddielink.me/vibe/v1";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

const card = (vibe: any) => reelCardHtml({ vibe, sharedUrl: SHARED_URL, sharePage: SHARE_PAGE });

const content = (html: string, key: string) => {
  const match = html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`));
  return match ? match[1] : null;
};

// A tag's value as a parser reads it: attribute entities are decoded, so a URL
// carrying a query string compares equal to the URL itself.
const decoded = (html: string, key: string) =>
  (content(html, key) || "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

const nativeVibe = {
  title: "Golden hour",
  caption: "Sunset on the rooftop, take three.",
  thumbnail: null,
  playback: { kind: "mux", playback_id: "pb_golden" },
  creator: { username: "baddie", photo_url: "https://media.example/avatar.jpg" },
};

describe("a shared vibe's card", () => {
  it("carries the video's own thumbnail, cropped to the card's shape", () => {
    expect(decoded(card(nativeVibe), "og:image")).toBe(
      "https://image.mux.com/pb_golden/thumbnail.jpg?width=1200&height=630&fit_mode=smartcrop"
    );
    expect(content(card(nativeVibe), "og:image:width")).toBe("1200");
    expect(content(card(nativeVibe), "og:image:height")).toBe("630");
  });

  it("carries the vibe's own title and its creator", () => {
    expect(content(card(nativeVibe), "og:title")).toBe("Golden hour | @baddie");
    expect(content(card(nativeVibe), "twitter:title")).toBe("Golden hour | @baddie");
    expect(card(nativeVibe)).toContain("<title>Golden hour | @baddie</title>");
  });

  it("carries the caption as the description", () => {
    expect(content(card(nativeVibe), "og:description")).toBe("Sunset on the rooftop, take three.");
  });

  it("uses a saved still for a vibe that has no Mux source", () => {
    const stored = { ...nativeVibe, playback: { kind: "file", file_url: "https://cdn.example/a.mp4" }, thumbnail: "https://media.example/still.jpg" };
    expect(content(card(stored), "og:image")).toBe("https://media.example/still.jpg");
  });

  it("falls back to the creator's photo, then to the brand image", () => {
    expect(content(card({ ...nativeVibe, playback: { kind: "none" } }), "og:image")).toBe("https://media.example/avatar.jpg");
    const bare = { ...nativeVibe, playback: { kind: "none" }, creator: { username: "baddie", photo_url: null } };
    expect(content(card(bare), "og:image")).toBe(
      "https://media.base44.com/images/public/6ab041b4a106539f0880807e/6a83ecc26_baddilinkhero1.png"
    );
  });

  it("trims a long caption instead of letting it fill the card", () => {
    const long = { ...nativeVibe, caption: "x".repeat(400) };
    const description = content(card(long), "og:description") || "";
    expect(description.length).toBeLessThanOrEqual(160);
    expect(description.endsWith("...")).toBe(true);
  });

  it("offers the real video file when the vibe has one", () => {
    const hosted = { ...nativeVibe, playback: { kind: "file", file_url: "https://cdn.example/a.mp4" } };
    expect(content(card(hosted), "og:video:secure_url")).toBe("https://cdn.example/a.mp4");
    // A Mux asset is not a file URL, so no player tag is invented for it.
    expect(content(card(nativeVibe), "og:video:secure_url")).toBeNull();
  });

  it("escapes what a creator typed, so no tag can be broken open", () => {
    const risky = {
      ...nativeVibe,
      title: 'He said "hi" & left',
      caption: "<script>alert(1)</script>",
      creator: { username: "baddie", photo_url: null },
    };
    const html = card(risky);
    expect(decoded(html, "og:title")).toBe('He said "hi" & left | @baddie');
    expect(html).toContain("&quot;hi&quot; &amp; left");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).not.toContain("<script>alert");
  });

  it("stays canonical to the share page and opens it", () => {
    const html = card(nativeVibe);
    expect(html).toContain(`<link rel="canonical" href="${SHARE_PAGE}">`);
    expect(content(html, "og:url")).toBe(SHARED_URL);
    expect(html).toContain(`content="0; url=${SHARE_PAGE}"`);
    expect(html).toContain(`<a href="${SHARE_PAGE}">`);
  });
});

describe("a link that resolves to nothing", () => {
  it("shows the plain brand card and never a creator's content", () => {
    const html = card(null);
    expect(content(html, "og:title")).toBe("BaddieLink - Your Link. Your Look. Your World.");
    expect(content(html, "og:image")).toBe(
      "https://media.base44.com/images/public/6ab041b4a106539f0880807e/6a83ecc26_baddilinkhero1.png"
    );
    expect(html).not.toContain("image.mux.com");
    expect(html).not.toContain("@baddie");
  });

  it("still sends the visitor to the share page, which explains the state", () => {
    expect(card(null)).toContain(`content="0; url=${SHARE_PAGE}"`);
  });
});

describe("sharing wiring", () => {
  const endpoint = read("base44/functions/vibePreview/entry.ts");
  const share = read("src/lib/reels.js");
  const app = read("src/App.jsx");

  it("describes a vibe only through the one shared visitor gate, and only when it plays", () => {
    expect(endpoint).toContain("if (isPubliclyShareableReel(link, profile) && reelIsPlayable(link)) {");
    expect(endpoint).toContain("let vibe: any = null");
  });

  it("serves the card as HTML, so an unfurler can read it", () => {
    expect(endpoint).toContain("'Content-Type': 'text/html; charset=utf-8'");
    expect(endpoint).toContain("reelCardHtml({ vibe, sharedUrl, sharePage })");
  });

  it("shared vibe links point at the server-rendered card", () => {
    expect(share).toContain("/functions/vibePreview?vibe_id=");
  });

  it("the share page itself stays the destination", () => {
    expect(app).toContain('path="/vibe/:id"');
  });
});