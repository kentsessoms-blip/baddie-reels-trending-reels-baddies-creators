import { format, parseISO } from "date-fns";
import { detectPlatform, PLATFORM_LABELS } from "@/lib/platforms";

const DAY = 86400000;
const KEY_PLATFORMS = ["tiktok", "instagram", "twitch", "youtube", "kick"];

const inRange = (records, since) => (since ? records.filter((r) => new Date(r.created_date).getTime() >= since) : records);

const top = (keys) => {
  const counts = {};
  keys.forEach((k) => { if (k) counts[k] = (counts[k] || 0) + 1; });
  const [key] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0] || [];
  return key || null;
};

const sourceLabel = (visit) => {
  if (visit.source === "nfc") return "NFC card";
  if (visit.source === "qr") return "QR code";
  if (!visit.referrer || visit.referrer === "direct") return "Direct";
  try { return new URL(visit.referrer).hostname.replace(/^www\./, ""); } catch { return "Direct"; }
};

function buildSeries(visits, clicks, days) {
  const keyOf = (d) => format(d, days ? "yyyy-MM-dd" : "yyyy-MM");
  const labelOf = (d) => format(d, days ? "MMM d" : "MMM yyyy");
  const buckets = new Map();
  // Every point carries its own period key as well as its label, so a period's
  // clicks can be lined up with another source's daily counts.
  if (days) for (let i = days - 1; i >= 0; i--) { const d = new Date(Date.now() - i * DAY); const k = keyOf(d); buckets.set(k, { date: k, label: labelOf(d), views: 0, clicks: 0 }); }
  const add = (record, field) => {
    const d = new Date(record.created_date);
    const k = keyOf(d);
    if (!buckets.has(k)) buckets.set(k, { date: k, label: labelOf(d), views: 0, clicks: 0 });
    buckets.get(k)[field] += 1;
  };
  visits.forEach((r) => add(r, "views"));
  clicks.forEach((r) => add(r, "clicks"));
  return [...buckets.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([, v]) => v);
}

export function computeStats({ visits, clicks, links, taps }, days) {
  const since = days ? Date.now() - days * DAY : null;
  const v = inRange(visits, since);
  const c = inRange(clicks, since);
  const t = inRange(taps, since);

  const platformOf = (click) => click.platform || detectPlatform(click.link_url);
  const platformCounts = c.reduce((acc, click) => { const p = platformOf(click); acc[p] = (acc[p] || 0) + 1; return acc; }, {});
  const extra = Object.keys(platformCounts).filter((p) => p !== "other" && !KEY_PLATFORMS.includes(p));
  const platforms = [...KEY_PLATFORMS, ...extra].map((key) => ({ key, label: PLATFORM_LABELS[key], clicks: platformCounts[key] || 0 }));

  const linkTotals = c.reduce((acc, click) => ({ ...acc, [click.link_id]: (acc[click.link_id] || 0) + 1 }), {});
  const linkRows = links.map((link) => ({ id: link.id, label: link.label, clicks: linkTotals[link.id] || 0 })).sort((a, b) => b.clicks - a.clicks);

  const topDayKey = top([...v, ...c].map((r) => format(new Date(r.created_date), "yyyy-MM-dd")));
  const topDevice = top(v.map((r) => r.device_type));

  return {
    views: v.length,
    nfcTaps: t.filter((tap) => (tap.source || "nfc") === "nfc").length,
    qrScans: t.filter((tap) => tap.source === 'qr').length,
    clicks: c.length,
    platforms,
    linkRows,
    topLink: linkRows.find((row) => row.clicks > 0)?.label || null,
    topSource: v.length ? top(v.map(sourceLabel)) : null,
    topDay: topDayKey ? format(parseISO(topDayKey), "EEE, MMM d") : null,
    topDevice: topDevice ? topDevice[0].toUpperCase() + topDevice.slice(1) : null,
    series: buildSeries(v, c, days),
  };
}