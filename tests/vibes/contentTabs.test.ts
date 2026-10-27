import { describe, it, expect } from "vitest";
import {
  VIBES_CONTENT_TAB_KEYS,
  VIBES_CONTENT_TAB_DEFAULT,
  VIBES_CONTENT_TAB_LABELS,
  isVibesContentTab,
  readVibesContentTab,
  contentTabSearch,
} from "../../src/lib/vibesContentTabs.js";

describe("vibes content tabs: the four declared tabs", () => {
  it("declares Posts, Videos, Reposts and Tagged, once each, in order", () => {
    expect(VIBES_CONTENT_TAB_KEYS).toEqual(["posts", "videos", "reposts", "tagged"]);
    expect(new Set(VIBES_CONTENT_TAB_KEYS).size).toBe(4);
    expect(VIBES_CONTENT_TAB_KEYS.map((key) => VIBES_CONTENT_TAB_LABELS[key]))
      .toEqual(["Posts", "Videos", "Reposts", "Tagged"]);
  });

  it("opens on the Posts grid by default", () => {
    expect(VIBES_CONTENT_TAB_DEFAULT).toBe("posts");
    expect(readVibesContentTab("")).toBe("posts");
    expect(readVibesContentTab("?theme=lifestyle")).toBe("posts");
  });
});

describe("vibes content tabs: URL selection", () => {
  it("reads only a declared tab, never an arbitrary value", () => {
    for (const key of VIBES_CONTENT_TAB_KEYS) {
      expect(readVibesContentTab(`?tab=${key}`)).toBe(key);
    }
    expect(isVibesContentTab("reels")).toBe(false);
    expect(readVibesContentTab("?tab=reels")).toBe("posts");
    expect(readVibesContentTab("?tab=")).toBe("posts");
  });

  it("keeps every other parameter and leaves the default tab out of the URL", () => {
    expect(contentTabSearch("?theme=beauty", "videos")).toBe("?theme=beauty&tab=videos");
    expect(contentTabSearch("?theme=beauty&tab=videos", "posts")).toBe("?theme=beauty");
    expect(contentTabSearch("", "posts")).toBe("");
    expect(contentTabSearch("", "tagged")).toBe("?tab=tagged");
  });

  it("never writes an unknown tab into the URL", () => {
    expect(contentTabSearch("?tab=videos", "reels")).toBe("");
    expect(readVibesContentTab(contentTabSearch("?theme=all", "reels"))).toBe("posts");
  });

  it("round-trips: the tab written is the tab read back", () => {
    for (const key of VIBES_CONTENT_TAB_KEYS) {
      expect(readVibesContentTab(contentTabSearch("?theme=all", key))).toBe(key);
    }
  });
});