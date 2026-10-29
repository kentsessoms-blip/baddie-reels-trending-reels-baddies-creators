// The four content tabs of the BaddieVibes page.
//
// Posts and Videos are two views of the ONE authorized dataset the /vibes feed
// already serves (getReelsFeed): posts render those vibes as a grid, videos play
// them in the existing vertical player. Reposts and Tagged have no relation
// stored anywhere in this app, so they render an honest "not collected yet"
// state rather than being filled with unrelated videos or invented activity.

export const VIBES_CONTENT_TAB_KEYS = ["posts", "videos", "reposts", "tagged"];

// The tab the page opens on when the URL selects nothing.
export const VIBES_CONTENT_TAB_DEFAULT = "posts";

export const VIBES_CONTENT_TAB_LABELS = {
  posts: "Posts",
  videos: "Videos",
  reposts: "Reposts",
  tagged: "Tagged",
};

export function isVibesContentTab(value) {
  return VIBES_CONTENT_TAB_KEYS.includes(String(value || ""));
}

/**
 * The tab a URL search string selects. Anything unknown falls back to `fallback`
 * (Posts by default), so the mobile watch layout can open on Videos without
 * changing the desktop default.
 */
export function readVibesContentTab(search, fallback = VIBES_CONTENT_TAB_DEFAULT) {
  const query = search ?? (typeof window === "undefined" ? "" : window.location.search);
  const value = new URLSearchParams(query).get("tab");
  if (isVibesContentTab(value)) return value;
  return isVibesContentTab(fallback) ? fallback : VIBES_CONTENT_TAB_DEFAULT;
}

/**
 * The search string that selects a tab, keeping every other parameter (theme,
 * the create intent, …) exactly as it was. The default tab stays out of the URL
 * so the plain /vibes address keeps working.
 */
export function contentTabSearch(search, key) {
  const params = new URLSearchParams(search ?? "");
  if (!isVibesContentTab(key) || key === VIBES_CONTENT_TAB_DEFAULT) params.delete("tab");
  else params.set("tab", key);
  const query = params.toString();
  return query ? `?${query}` : "";
}