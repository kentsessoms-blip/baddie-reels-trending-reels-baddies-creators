// Bulk import of existing link-in-bio data.
//
// Turns what a creator copies out of another platform — one URL per line, a
// "Label, URL" list, a spreadsheet range, a CSV file or a JSON export — into the
// BaddieLink rows a profile already uses. Everything here is pure: parsing,
// normalising and de-duplicating happen in the browser, and nothing is stored
// until the creator confirms the import.

import { detectService } from "@/lib/baddieServices";

// One import is capped so a huge paste can't build an unusable page in one go.
export const MAX_IMPORT_ROWS = 60;

const SCHEME = /^(https?:\/\/|mailto:|tel:|sms:|smsto:|facetime:)/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const PHONE = /^\+?[\d\s().-]{7,20}$/;
const DOMAIN = /^[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.[a-z]{2,}(?:[/?#]|$)/i;
const MARKDOWN_LINK = /^\[([^\]]*)\]\(\s*([^)\s]+)\s*\)$/;
const LEADING_BULLET = /^(?:[-*•‣▪●◦–—]+|\d+[.)])\s+/;
const LEADING_EMOJI = /^(\p{Extended_Pictographic}\uFE0F?)\s+/u;
const JSON_ARRAY_KEYS = ["links", "data", "items", "entries", "children", "linktree", "profile"];

const HEADER_WORDS = new Set([
  "title", "url", "link", "links", "label", "name", "href", "text",
  "link title", "link url", "description", "handle", "platform",
]);

const OPENERS = { ")": "(", "]": "[", ">": "<", "'": null, '"': null };

const countOf = (value, character) => value.split(character).length - 1;

// Pasted links often arrive wrapped in prose: "(https://x.com/y)," or "url’".
// Trim that away, but keep a closing bracket that belongs to the link itself —
// https://en.wikipedia.org/wiki/Cheese_(food) must survive intact.
function trimEdges(raw) {
  let value = String(raw).replace(/^[<("'[]+/, "").replace(/[.,;:]+$/, "");
  for (let guard = 0; guard < 4; guard += 1) {
    const last = value.slice(-1);
    if (!last || !(last in OPENERS)) break;
    const opener = OPENERS[last];
    if (opener && countOf(value, last) <= countOf(value, opener)) break;
    value = value.slice(0, -1).replace(/[.,;:]+$/, "");
  }
  return value;
}

// One link, cleaned up and given a scheme. Returns null when the text isn't
// something we can store as a link url.
export function normalizeUrl(raw) {
  if (raw === null || raw === undefined) return null;
  const value = trimEdges(String(raw).trim());
  if (!value) return null;
  if (SCHEME.test(value)) return value;
  if (EMAIL.test(value)) return `mailto:${value.toLowerCase()}`;
  if (PHONE.test(value) && (value.match(/\d/g) || []).length >= 7) return `tel:${value.replace(/[\s().-]/g, "")}`;
  if (/^www\./i.test(value)) return `https://${value}`;
  if (DOMAIN.test(value)) return `https://${value}`;
  return null;
}

// A label to start from when the creator didn't give one.
export function labelFromUrl(url) {
  const service = detectService(url);
  if (service) return service.label;
  if (/^mailto:/i.test(url)) return "Email me";
  if (/^tel:/i.test(url)) return "Call me";
  if (/^(?:sms|smsto):/i.test(url)) return "Text me";
  try {
    return new URL(url).hostname.replace(/^www\./i, "");
  } catch {
    return "Link";
  }
}

// "Label, url" / "Label | url" / a spreadsheet row / "url, Label" — or a bare url.
function splitLabelUrl(line) {
  for (const separator of ["\t", "|", " — ", " – ", " - ", ",", ";"]) {
    const at = line.indexOf(separator);
    if (at < 0) continue;
    const left = line.slice(0, at).trim();
    const right = line.slice(at + separator.length).trim();
    if (!left || !right) continue;
    const leftUrl = normalizeUrl(left);
    const rightUrl = normalizeUrl(right);
    if (rightUrl && !leftUrl) return { label: left, url: rightUrl };
    if (leftUrl && !rightUrl) return { label: right, url: leftUrl };
  }
  const url = normalizeUrl(line);
  return url ? { label: "", url } : null;
}

// A CSV/TSV header row such as "Title,URL" is not a link — drop it silently.
function isHeaderRow(line) {
  const parts = line.split(/[\t,|;]/).map((part) => part.trim().toLowerCase()).filter(Boolean);
  return parts.length > 0 && parts.length <= 3 && parts.every((part) => HEADER_WORDS.has(part));
}

function firstString(...values) {
  for (const value of values) if (typeof value === "string" && value.trim()) return value.trim();
  return "";
}

// JSON exports (Linktree/Beacons style): arrays of {title, url}, an object with
// a links array, or a plain { label: url } map.
function parseJsonLinks(source) {
  if (!/^[[{]/.test(source)) return null;
  let data;
  try {
    data = JSON.parse(source);
  } catch {
    return null;
  }

  const found = [];
  const collect = (value) => {
    if (Array.isArray(value)) {
      value.forEach(collect);
      return;
    }
    if (!value || typeof value !== "object") return;
    const url = firstString(value.url, value.href, value.link, value.linkUrl, value.target);
    if (url) {
      found.push({ label: firstString(value.title, value.label, value.name, value.text), url });
      return;
    }
    JSON_ARRAY_KEYS.forEach((key) => {
      if (value[key]) collect(value[key]);
    });
    Object.entries(value).forEach(([key, entry]) => {
      if (typeof entry === "string") found.push({ label: key, url: entry });
    });
  };
  collect(data);
  return found.length ? found : null;
}

// Any supported text → raw {label, url} pairs plus how many lines we couldn't read.
export function parseImportText(text) {
  const source = String(text || "").trim();
  if (!source) return { rows: [], skipped: 0 };

  const jsonRows = parseJsonLinks(source);
  if (jsonRows) return { rows: jsonRows, skipped: 0 };

  const rows = [];
  let skipped = 0;
  for (const rawLine of source.split(/\r?\n/)) {
    let line = rawLine.trim();
    if (!line) continue;
    line = line.replace(LEADING_BULLET, "").trim();
    if (!line || isHeaderRow(line)) continue;

    const markdown = line.match(MARKDOWN_LINK);
    if (markdown) {
      const url = normalizeUrl(markdown[2]);
      if (url) {
        rows.push({ label: markdown[1].trim(), url });
        continue;
      }
    }

    const split = splitLabelUrl(line);
    if (split) {
      rows.push(split);
      continue;
    }
    skipped += 1;
  }
  return { rows, skipped };
}

// Raw pairs → the editable rows the review list shows. Links already on the
// profile, and repeats inside the paste, are counted instead of imported.
export function buildImport(text, existingLinks = []) {
  const parsed = parseImportText(text);
  const existing = new Set((existingLinks || []).map((link) => String(link.url || "").toLowerCase()));
  const seen = new Set();
  const ready = [];
  let duplicates = 0;

  for (const row of parsed.rows) {
    const key = row.url.toLowerCase();
    if (existing.has(key) || seen.has(key)) {
      duplicates += 1;
      continue;
    }
    seen.add(key);
    const service = detectService(row.url);
    let label = row.label || labelFromUrl(row.url);
    let icon = service?.emoji || "";
    if (!service) {
      const emoji = label.match(LEADING_EMOJI);
      if (emoji) {
        icon = emoji[1];
        label = label.slice(emoji[0].length);
      }
    }
    ready.push({
      key: `${ready.length}-${key}`,
      label: (label || labelFromUrl(row.url)).slice(0, 80),
      url: row.url,
      icon,
      category: service?.category || "social",
      service: service?.key || null,
    });
  }

  const over = Math.max(0, ready.length - MAX_IMPORT_ROWS);
  return { rows: over ? ready.slice(0, MAX_IMPORT_ROWS) : ready, skipped: parsed.skipped, duplicates, over };
}

// Reviewed rows → the records the profile stores, mirroring the single-link form.
export function importRecords(rows, profile, startOrder = 0) {
  return (rows || []).map((row, index) => ({
    profile_id: profile.id,
    profile_visibility: profile.visibility || (profile.is_private ? "private" : "public"),
    profile_is_age_restricted: !!profile.is_age_restricted,
    approved_emails: profile.approved_emails || [],
    category: row.category,
    label: row.label.trim(),
    url: row.url,
    icon: row.icon,
    custom_image: "",
    background_image: "",
    button_style: "default",
    featured: false,
    is_18_plus: false,
    enabled: true,
    access_level: "public",
    access_password: "",
    subscriber_emails: [],
    order: startOrder + index,
  }));
}