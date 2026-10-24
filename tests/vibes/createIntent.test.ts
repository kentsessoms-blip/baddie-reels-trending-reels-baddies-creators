import { describe, it, expect } from "vitest";
import {
  VIBES_CREATE_PATH,
  VIBES_CREATE_LOGIN_PATH,
  VIBES_CREATE_ACTIONS,
  VIBES_CREATE_ACTION_ORDER,
  vibesCreateHref,
  vibesCreateHrefFor,
  vibesCreatePath,
  readVibesCreateAction,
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

describe("vibes create intent: dashboard shortcut modes", () => {
  it("covers exactly the three creation modes, once each", () => {
    expect(VIBES_CREATE_ACTION_ORDER).toEqual(["upload", "record", "link"]);
    expect(new Set(VIBES_CREATE_ACTION_ORDER).size).toBe(3);
    for (const id of VIBES_CREATE_ACTION_ORDER) expect(VIBES_CREATE_ACTIONS[id]).toBe(id);
  });

  it("sends every shortcut into the existing composer, never into profile editing", () => {
    for (const id of VIBES_CREATE_ACTION_ORDER) {
      const path = vibesCreatePath(id);
      expect(path).toBe(`/vibes?create=1&intent=${id}`);
      expect(path).not.toContain("/dashboard");
      expect(hasVibesCreateIntent(path.split("?")[1])).toBe(true);
      expect(readVibesCreateAction(path.split("?")[1])).toBe(id);
    }
  });

  it("keeps the requested mode for a logged-out visitor signing in", () => {
    for (const id of VIBES_CREATE_ACTION_ORDER) {
      const href = vibesCreateHrefFor(id, false);
      expect(href.startsWith("/login?returnTo=")).toBe(true);
      const returnTo = new URLSearchParams(href.split("?")[1]).get("returnTo");
      expect(returnTo).toBe(vibesCreatePath(id));
      expect(returnTo?.startsWith("/")).toBe(true);
      expect(returnTo?.startsWith("//")).toBe(false);
    }
  });

  it("falls back to the plain composer for an unknown or missing mode", () => {
    expect(vibesCreatePath(null)).toBe(VIBES_CREATE_PATH);
    expect(vibesCreatePath(undefined)).toBe(VIBES_CREATE_PATH);
    expect(vibesCreatePath("delete")).toBe(VIBES_CREATE_PATH);
    expect(vibesCreatePath("constructor")).toBe(VIBES_CREATE_PATH);
    expect(vibesCreateHrefFor("delete", true)).toBe(VIBES_CREATE_PATH);
  });

  it("ignores a mode that isn't one of the three, or a stray one without the intent", () => {
    expect(readVibesCreateAction("?create=1&intent=record")).toBe("record");
    expect(readVibesCreateAction("?create=1")).toBe(null);
    expect(readVibesCreateAction("?create=1&intent=unknown")).toBe(null);
    expect(readVibesCreateAction("?intent=record")).toBe(null);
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