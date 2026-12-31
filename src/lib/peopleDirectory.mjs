// Public directory only: rely on the existing server's opt-in, review,
// visibility, age and block checks. Never query BaddieProfile directly.
const PAGE_SIZE = 24;
const MAX_PAGES = 5;
export const PEOPLE_PATH = "/people/find";
const HANDLE = /^[A-Za-z0-9_.]{2,40}$/;
const HOSTS = new Set(["baddie.id", "www.baddie.id", "baddielink.me", "www.baddielink.me"]);

export function publicHandle(input) {
  const raw = String(input || "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) {
    try {
      const url = new URL(raw);
      if (!HOSTS.has(url.hostname.toLowerCase()) || url.username || url.password || url.port || url.protocol !== "https:") return "";
      const segments = url.pathname.split("/").filter(Boolean);
      const value = segments.length === 2 && segments[0] === "profile" ? segments[1] : segments.length === 1 ? segments[0] : "";
      const decoded = decodeURIComponent(value);
      return HANDLE.test(decoded) ? decoded : "";
    } catch { return ""; }
  }
  const handle = raw.replace(/^@/, "");
  return HANDLE.test(handle) ? handle : "";
}

export async function loadPeopleDirectory(invoke, { collegeId, destination } = {}) {
  const byHandle = new Map();
  const base = collegeId ? { scope: "college", college_id: collegeId } : { scope: "all" };
  let offset = 0;
  let last = {};
  for (let index = 0; index < MAX_PAGES; index += 1) {
    const result = await invoke("getShowcaseCreators", { ...base, ...(destination ? { destination } : {}), limit: PAGE_SIZE, offset });
    last = result?.data || {};
    if (last.error) throw new Error(last.error);
    for (const card of Array.isArray(last.items) ? last.items : []) {
      if (typeof card.username !== "string" || !HANDLE.test(card.username)) continue;
      byHandle.set(card.username.toLowerCase(), card);
    }
    if (!last.has_more) break;
    const next = Number(last.next_cursor);
    if (!Number.isInteger(next) || next <= offset) throw new Error("Invalid directory cursor");
    offset = next;
  }
  return { items: Array.from(byHandle.values()), note: last.note || "", state: last.state, limited: !!last.pool_limited || !!last.has_more };
}
export function filterPeople(items, text, followingOnly = false, changes = {}) {
  const term = String(text || "").trim().replace(/^@/, "").toLowerCase();
  return (items || []).filter((card) => {
    const following = changes[card.username.toLowerCase()]?.following ?? card.viewer_following;
    if (followingOnly && !following) return false;
    return !term || [card.username, card.display_name].some((value) => String(value || "").toLowerCase().includes(term));
  });
}