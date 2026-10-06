import { describe, it, expect } from "vitest";
import { issueGrant, verifyGrant, GRANT_TTL_MS } from "../../base44/shared/accessGrant.ts";

const SECRET = "test-secret-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const profileA = { id: "profile-A", visibility: "private", is_private: true, profile_password: "hashA" };
const profileB = { id: "profile-B", visibility: "private", is_private: true, profile_password: "hashA" };
const NOW = 1_800_000_000_000;

describe("access grant: valid use", () => {
  it("verifies for the profile it was issued for", async () => {
    const { token } = await issueGrant(SECRET, profileA, NOW);
    expect(await verifyGrant(SECRET, token, profileA, NOW + 1000)).toBe(true);
  });
});

describe("access grant: cannot be forged", () => {
  it("rejects empty, garbage and non-string tokens", async () => {
    for (const t of ["", "abc", "a.b", "a.b.c", null, undefined, 42, {}, "x".repeat(5000)]) {
      expect(await verifyGrant(SECRET, t, profileA, NOW)).toBe(false);
    }
  });
  it("rejects a token signed with a different secret", async () => {
    const { token } = await issueGrant("another-secret-bbbbbbbbbbbbbbbbbbbbbbbbbbbb", profileA, NOW);
    expect(await verifyGrant(SECRET, token, profileA, NOW)).toBe(false);
  });
  it("rejects a tampered payload that keeps the old signature", async () => {
    const { token } = await issueGrant(SECRET, profileA, NOW);
    const [, sig] = token.split(".");
    const forgedPayload = btoa(JSON.stringify({ p: "profile-A", f: "x", e: NOW + 10 * GRANT_TTL_MS }))
      .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    expect(await verifyGrant(SECRET, `${forgedPayload}.${sig}`, profileA, NOW)).toBe(false);
  });
  it("rejects an unsigned token built by hand", async () => {
    const payload = btoa(JSON.stringify({ p: "profile-A", e: NOW + GRANT_TTL_MS })).replace(/=+$/, "");
    expect(await verifyGrant(SECRET, `${payload}.AAAA`, profileA, NOW)).toBe(false);
  });
  it("refuses to verify or issue with an empty secret", async () => {
    const { token } = await issueGrant(SECRET, profileA, NOW);
    expect(await verifyGrant("", token, profileA, NOW)).toBe(false);
    await expect(issueGrant("", profileA, NOW)).rejects.toThrow();
  });
});

describe("access grant: cannot be reused for another profile", () => {
  it("a grant for profile A does not open profile B (even with the same password hash)", async () => {
    const { token } = await issueGrant(SECRET, profileA, NOW);
    expect(await verifyGrant(SECRET, token, profileB, NOW)).toBe(false);
  });
});

describe("access grant: expiration", () => {
  it("is valid until the expiry and invalid after it", async () => {
    const { token } = await issueGrant(SECRET, profileA, NOW);
    expect(await verifyGrant(SECRET, token, profileA, NOW + GRANT_TTL_MS)).toBe(true);
    expect(await verifyGrant(SECRET, token, profileA, NOW + GRANT_TTL_MS + 1)).toBe(false);
  });
});

describe("access grant: revocation", () => {
  it("is revoked when the profile password changes", async () => {
    const { token } = await issueGrant(SECRET, profileA, NOW);
    expect(await verifyGrant(SECRET, token, { ...profileA, profile_password: "newHash" }, NOW)).toBe(false);
  });
  it("is revoked when the password is removed", async () => {
    const { token } = await issueGrant(SECRET, profileA, NOW);
    expect(await verifyGrant(SECRET, token, { ...profileA, profile_password: "" }, NOW)).toBe(false);
  });
  it("is revoked when visibility changes (public, paused, private again with new state)", async () => {
    const { token } = await issueGrant(SECRET, profileA, NOW);
    expect(await verifyGrant(SECRET, token, { ...profileA, visibility: "public", is_private: false }, NOW)).toBe(false);
    expect(await verifyGrant(SECRET, token, { ...profileA, visibility: "paused" }, NOW)).toBe(false);
  });
  it("is revoked when the signing key is rotated or deactivated", async () => {
    const { token } = await issueGrant(SECRET, profileA, NOW);
    expect(await verifyGrant("rotated-key-cccccccccccccccccccccccccccccc", token, profileA, NOW)).toBe(false);
  });
});