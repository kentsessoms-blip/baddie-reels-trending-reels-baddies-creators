import { describe, it, expect } from "vitest";
import { buildProfileMeta } from "../../src/components/profile/useProfileMetadata.js";

const johanna = {
  username: "pisceanwarrior",
  display_name: "Johanna Garnuette",
  photo_url: "https://media.base44.com/images/public/abc/photo.jpg",
  bio: "Owner of: SoulRandom Giftique & Tarot",
  location: "Secretville",
  occupation: "Owner",
  phone_number: "555-0000",
  email_button: true,
};

describe("buildProfileMeta: share-visible profile (Johanna / pisceanwarrior)", () => {
  const meta = buildProfileMeta(johanna);

  it("title is 'Name (@username) | BaddieLink'", () => {
    expect(meta.title).toBe("Johanna Garnuette (@pisceanwarrior) | BaddieLink");
  });

  it("og:url / canonical is the normalized profile URL on the brand domain", () => {
    expect(meta.url).toBe("https://www.baddielink.me/pisceanwarrior");
  });

  it("robots is noindex,nofollow,noarchive — profiles are never searchable", () => {
    expect(meta.robots).toBe("noindex,nofollow,noarchive");
  });

  it("description uses only the share-visible name, never bio/location/contact", () => {
    expect(meta.description).toBe("Johanna Garnuette is on BaddieLink. See links, content, and more.");
    expect(meta.description).not.toContain("SoulRandom");
    expect(meta.description).not.toContain("Secretville");
    expect(meta.description).not.toContain("Owner");
  });

  it("image is the public avatar only, never gallery/contact docs", () => {
    expect(meta.image).toBe(johanna.photo_url);
  });
});

describe("buildProfileMeta: privacy / fallback cases", () => {
  it("falls back to the brand image when no public avatar is set", () => {
    const m = buildProfileMeta({ username: "someone", display_name: "Someone" });
    expect(m.image).toMatch(/^https:\/\/media\.base44\.com\//);
  });

  it("uses the username when display_name is missing", () => {
    const m = buildProfileMeta({ username: "handleonly" });
    expect(m.title).toBe("handleonly (@handleonly) | BaddieLink");
    expect(m.url).toBe("https://www.baddielink.me/handleonly");
  });

  it("encodes the username into the canonical URL", () => {
    const m = buildProfileMeta({ username: "café girl", display_name: "Café" });
    expect(m.url).toBe("https://www.baddielink.me/caf%C3%A9%20girl");
  });
});