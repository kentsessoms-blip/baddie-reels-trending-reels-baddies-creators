import { describe, it, expect } from "vitest";
import {
  VIBES_CREATE_PATH,
  VIBES_CREATE_LOGIN_PATH,
  vibesCreateHref,
  hasVibesCreateIntent,
  resolveVibesCreateIntent,
} from "../../src/lib/vibesCreateIntent.js";

describe("vibes create intent: single canonical target", () => {
  it("points every Create entry point at the composer, never profile management", () => {
    expect(VIBES_CREATE_PATH).toBe("/vibes?create=1");
    expect(VIBES_CREATE_PATH).not.toContain("/dashboard");
    expect(vibesCreateHref(true)).toBe("/vibes?create=1");
    expect(vibesCreateHref(true)).not.toContain("/dashboard");
  });

  it("sends logged-out visitors through login with a same-origin composer return intent", () => {
    const href = vibesCreateHref(false);
    expect(href.startsWith("/login?returnTo=")).toBe(true);
    const returnTo = new URLSearchParams(href.split("?")[1]).get("returnTo");
    expect(returnTo).toBe(VIBES_CREATE_PATH);
    expect(returnTo?.startsWith("/")).toBe(true);
    expect(returnTo?.startsWith("//")).toBe(false);
    expect(VIBES_CREATE_LOGIN_PATH).toBe(href);
  });
});

describe("vibes create intent: parsing", () => {
  it("recognises only the exact create flag", () => {
    expect(hasVibesCreateIntent("?create=1")).toBe(true);
    expect(hasVibesCreateIntent("?theme=lifestyle&create=1")).toBe(true);
    expect(hasVibesCreateIntent("?create=0")).toBe(false);
    expect(hasVibesCreateIntent("?create")).toBe(false);
    expect(hasVibesCreateIntent("")).toBe(false);
    expect(hasVibesCreateIntent("?tab=following")).toBe(false);
  });
});

describe("vibes create intent: arrival resolution", () => {
  const member = { id: "user-1" };

  it("opens the existing composer for a signed-in member", () => {
    expect(resolveVibesCreateIntent({ user: member, isLoadingAuth: false, intent: true })).toBe("open-composer");
  });

  it("sends a logged-out visitor through login instead of opening the composer", () => {
    expect(resolveVibesCreateIntent({ user: null, isLoadingAuth: false, intent: true })).toBe("redirect-login");
  });

  it("waits while auth is still resolving, then acts once", () => {
    expect(resolveVibesCreateIntent({ user: null, isLoadingAuth: true, intent: true })).toBe("wait");
    expect(resolveVibesCreateIntent({ user: member, isLoadingAuth: true, intent: true })).toBe("wait");
  });

  it("does nothing without the intent — plain /vibes only watches", () => {
    expect(resolveVibesCreateIntent({ user: member, isLoadingAuth: false, intent: false })).toBe("idle");
    expect(resolveVibesCreateIntent({ user: null, isLoadingAuth: false, intent: false })).toBe("idle");
  });
});