import { describe, expect, it } from "vitest";
import { normalizeClaimHandle, selectPublicReels } from "../../src/lib/premiumDiscovery.js";

const clip = (id: string, username: string, audience = "public", access?: string) => ({ id, creator: { username }, audience, access });
describe("premium public discovery", () => {
  it("never shows locked, nonpublic, restricted or duplicate reels", () => {
    const feed = { items: [clip("a", "jada"), clip("a","jada"), clip("b","jada","vip"), clip("c","jada","public","vip"), clip("d","elsewhere")] };
    expect(selectPublicReels(feed, "JADA").map(item => item.id)).toEqual(["a"]);
    expect(selectPublicReels({ ...feed, restricted: true })).toEqual([]);
    expect(selectPublicReels({ ...feed, error: "unavailable" })).toEqual([]);
  });
  it("limits home cards and handles empty feeds", () => {
    expect(selectPublicReels({ items: [clip("a","j"),clip("b","k")] }, undefined, 1).map(item=>item.id)).toEqual(["a"]);
    expect(selectPublicReels(undefined)).toEqual([]);
  });
  it("normalizes claims without implying availability", () => {
    expect(normalizeClaimHandle("@Jada Studio!")).toBe("jadastudio");
    expect(normalizeClaimHandle("a".repeat(50))).toHaveLength(30);
  });
});
