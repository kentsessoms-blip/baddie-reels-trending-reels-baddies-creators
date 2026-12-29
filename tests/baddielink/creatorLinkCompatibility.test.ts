import { describe, expect, it, vi, afterEach } from "vitest";
import { isBaddieLinkHost } from "../../src/lib/baddielinkHost";
import { linkPageUrl } from "../../src/lib/linksPage/url";
import { profileUrl } from "../../src/lib/profileUrl";

describe("Creator link compatibility", () => {
  afterEach(() => vi.unstubAllGlobals());
  for (const hostname of ["baddielink.me", "www.baddielink.me"]) {
    it("keeps existing short links and profile QR on "+hostname, () => {
      vi.stubGlobal("window", { location: {hostname} });
      expect(isBaddieLinkHost()).toBe(true);
      expect(linkPageUrl("creator_24")).toBe("https://baddielink.me/creator_24");
      expect(linkPageUrl("a b/c")).toBe("https://baddielink.me/a%20b%2Fc");
    });
  }
  it("still directs the full card to the verified profile domain", () => {
    expect(profileUrl("creator_24")).toBe("https://baddie.id/profile/creator_24");
    expect(isBaddieLinkHost("baddiereels.tv")).toBe(false);
  });
});
