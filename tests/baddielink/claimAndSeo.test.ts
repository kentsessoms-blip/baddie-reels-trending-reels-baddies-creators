import { describe, expect, it } from "vitest";
import { normalizeClaimHandle, rememberClaimHandle, readClaimHandle, clearClaimHandle } from "../../src/lib/claimHandle";
import { baddieLinkPageSeo } from "../../src/lib/baddielinkSeo";
function storage() {
  const data = new Map();
  return { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: k => data.delete(k) };
}
describe("BaddieLink claim hint", () => {
  it("preserves a valid typed handle across the registration route", () => {
    const session = storage();
    expect(rememberClaimHandle("Creator_24", session)).toBe(true);
    expect(readClaimHandle(session)).toBe("creator_24");
    clearClaimHandle(session);
    expect(readClaimHandle(session)).toBe("");
  });
  it("takes only supported handle characters and does not reserve empty or one-character hints", () => {
    expect(normalizeClaimHandle("@Hello-World!")).toBe("helloworld");
    expect(rememberClaimHandle("x", storage())).toBe(false);
    expect(rememberClaimHandle("valid", null)).toBe(false);
  });
});
describe("domain-specific metadata", () => {
  it("keeps the BaddieLink home separate from Reels", () => {
    const home = baddieLinkPageSeo("www.baddielink.me", "/");
    expect(home?.canonical).toBe("https://baddielink.me/");
    expect(home?.title).toContain("BaddieLink");
    expect(baddieLinkPageSeo("baddielink.me", "/reels")?.title).toBe("Baddie Reels | Short Videos & Creators");
  });
  it("does not change profiles, NFC routes, authentication, or other brands", () => {
    for (const path of ["/creator_24", "/t/test", "/register", "/login"]) expect(baddieLinkPageSeo("baddielink.me", path)).toBeNull();
    for (const host of ["baddie.id","baddiereels.tv","baddietrucker.com"]) expect(baddieLinkPageSeo(host, "/")).toBeNull();
  });
});
