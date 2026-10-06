import { describe, it, expect } from "vitest";
import { decideAccess, checkLinkUnlock, isLinkGated } from "../../base44/shared/profileAccess.ts";

const priv = { id: "p1", created_by_id: "owner-1", visibility: "private", approved_emails: ["friend@example.com"] };

describe("decideAccess: private profile", () => {
  it("1. anonymous viewer without a grant is locked", () => {
    expect(decideAccess({ profile: priv, viewer: null, grantOk: false })).toBe("locked");
  });
  it("2. wrong password never produces a grant, so the viewer stays locked", () => {
    expect(decideAccess({ profile: priv, viewer: null, grantOk: false })).toBe("locked");
  });
  it("2. a valid grant opens the visitor view, not owner access", () => {
    expect(decideAccess({ profile: priv, viewer: null, grantOk: true })).toBe("open");
  });
  it("3. another authenticated member (not approved) is locked", () => {
    const other = { id: "member-2", email: "stranger@example.com", role: "user" };
    expect(decideAccess({ profile: priv, viewer: other, grantOk: false })).toBe("locked");
  });
  it("approved email (case-insensitive) is open, still not owner", () => {
    const v = { id: "member-3", email: "Friend@Example.com", role: "user" };
    expect(decideAccess({ profile: priv, viewer: v, grantOk: false })).toBe("open");
  });
  it("owner and admin are recognised", () => {
    expect(decideAccess({ profile: priv, viewer: { id: "owner-1", role: "user" }, grantOk: false })).toBe("owner");
    expect(decideAccess({ profile: priv, viewer: { id: "x", role: "admin" }, grantOk: false })).toBe("admin");
  });
  it("a viewer with no id never matches a profile with no created_by_id", () => {
    const orphan = { id: "p2", visibility: "private" };
    expect(decideAccess({ profile: orphan, viewer: {}, grantOk: false })).toBe("locked");
    expect(decideAccess({ profile: orphan, viewer: null, grantOk: false })).toBe("locked");
  });
  it("legacy is_private without visibility is treated as private", () => {
    expect(decideAccess({ profile: { id: "p3", is_private: true }, viewer: null, grantOk: false })).toBe("locked");
  });
  it("paused profiles are closed to everyone except owner/admin, grants do not help", () => {
    const paused = { ...priv, visibility: "paused" };
    expect(decideAccess({ profile: paused, viewer: null, grantOk: true })).toBe("paused");
    expect(decideAccess({ profile: paused, viewer: { id: "owner-1" }, grantOk: false })).toBe("owner");
  });
  it("public profiles are open to anonymous viewers", () => {
    expect(decideAccess({ profile: { id: "p4", visibility: "public" }, viewer: null, grantOk: false })).toBe("open");
  });
});

describe("checkLinkUnlock: protected links", () => {
  const pwLink = { access_level: "password", access_password: "s3cret" };
  const subLink = { access_level: "subscriber", subscriber_emails: ["Fan@Example.com"] };
  it("public links need nothing", () => {
    expect(isLinkGated({ access_level: "public" })).toBe(false);
    expect(checkLinkUnlock({ access_level: "public" }, {})).toBe(true);
  });
  it("password link: wrong, empty and correct", () => {
    expect(checkLinkUnlock(pwLink, { password: "nope" })).toBe(false);
    expect(checkLinkUnlock(pwLink, { password: "" })).toBe(false);
    expect(checkLinkUnlock(pwLink, {})).toBe(false);
    expect(checkLinkUnlock(pwLink, { password: "s3cret" })).toBe(true);
  });
  it("password link with an empty stored secret never unlocks", () => {
    expect(checkLinkUnlock({ access_level: "password", access_password: "" }, { password: "" })).toBe(false);
    expect(checkLinkUnlock({ access_level: "password" }, { password: "anything" })).toBe(false);
  });
  it("subscriber link: anonymous, other member and listed subscriber", () => {
    expect(checkLinkUnlock(subLink, {})).toBe(false);
    expect(checkLinkUnlock(subLink, { viewerEmail: "other@example.com" })).toBe(false);
    expect(checkLinkUnlock(subLink, { viewerEmail: "fan@example.com" })).toBe(true);
  });
  it("unknown access levels fail closed", () => {
    expect(checkLinkUnlock({ access_level: "weird" }, { password: "x" })).toBe(false);
  });
});