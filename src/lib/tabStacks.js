// Per-tab navigation memory for the mobile bottom tabs.
//
// Each tab remembers the last path the member was on inside it (session only).
// Switching tabs reopens that path, so the browser's own back stack and the
// tab's place are both kept; re-selecting the tab you are already on resets it
// to its root.

const STORAGE_KEY = "baddietap.tabStacks.v1";

export const TABS = [
  { key: "home", root: "/", match: (path) => path === "/" },
  { key: "links", root: "/links", match: (path) => path === "/links" || path.startsWith("/links/") },
  { key: "dashboard", root: "/dashboard", match: (path) => path === "/dashboard" || path.startsWith("/dashboard/") },
  { key: "my-tap", root: "/my-tap", match: (path) => path === "/my-tap" || path.startsWith("/my-tap/") },
  { key: "help", root: "/help", match: (path) => path === "/help" || path.startsWith("/help/") },
];

export function tabForPath(pathname) {
  return TABS.find((tab) => tab.match(pathname)) || null;
}

function readStacks() {
  try {
    return JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

function writeStacks(stacks) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stacks));
  } catch {
    // Storage can be unavailable in private modes; the tabs still work.
  }
}

export function rememberTab(pathname) {
  const tab = tabForPath(pathname);
  if (!tab) return;
  const stacks = readStacks();
  stacks[tab.key] = pathname;
  writeStacks(stacks);
}

// Where a bottom tab should take the member: the tab's remembered path when
// coming from another tab, or its root when it is already the active tab.
export function tabTarget(rootPath, pathname) {
  const tab = TABS.find((item) => item.root === rootPath);
  if (!tab) return rootPath;
  const current = tabForPath(pathname);
  if (current?.key === tab.key) return tab.root;
  const stored = readStacks()[tab.key];
  return stored && stored !== tab.root ? stored : tab.root;
}