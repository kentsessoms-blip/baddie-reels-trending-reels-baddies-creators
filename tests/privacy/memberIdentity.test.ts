import { describe, it, expect } from "vitest";
import { newMemberNumber, newPublicToken, memberQrUrl } from "../../base44/shared/memberIdentity.ts";

describe("newMemberNumber", () => {
  it("matches M + 8 digits", () => {
    for (let i = 0; i < 500; i++) {
      expect(newMemberNumber()).toMatch(/^M\d{8}$/);
    }
  });
  it("is effectively unique over 1000 draws (10^8 space)", () => {
    const nums = new Set(Array.from({ length: 1000 }, () => newMemberNumber()));
    expect(nums.size).toBeGreaterThan(990);
  });
  it("is non-sequential — not sorted ascending", () => {
    const seq = Array.from({ length: 50 }, () => newMemberNumber());
    const sorted = [...seq].sort();
    expect(seq).not.toEqual(sorted);
  });
  it("is not a credential — prefixed M, digits only, no secret entropy", () => {
    const n = newMemberNumber();
    expect(n.startsWith("M")).toBe(true);
    expect(n.slice(1)).toMatch(/^\d{8}$/);
  });
});

describe("newPublicToken", () => {
  it("is 24 base32 chars with no ambiguous 0/O/1/I", () => {
    for (let i = 0; i < 500; i++) {
      const t = newPublicToken();
      expect(t).toMatch(/^[A-Z2-9]{24}$/);
      expect(t).not.toMatch(/[01OI]/);
    }
  });
  it("is unguessable — no collisions over 3000 draws", () => {
    const set = new Set(Array.from({ length: 3000 }, () => newPublicToken()));
    expect(set.size).toBe(3000);
  });
});

describe("memberQrUrl", () => {
  it("builds the canonical /m/ URL on the brand domain", () => {
    expect(memberQrUrl("ABC234XYZ")).toBe("https://www.baddielink.me/m/ABC234XYZ");
  });
  it("encodes the token", () => {
    expect(memberQrUrl("a b/c")).toBe("https://www.baddielink.me/m/a%20b%2Fc");
  });
  it("does not embed the member number (token is unguessable, not the number)", () => {
    const url = memberQrUrl(newPublicToken());
    expect(url).toMatch(/\/m\/[A-Z2-9]{24}$/);
    expect(url).not.toMatch(/\/m\/M\d{8}/);
  });
});