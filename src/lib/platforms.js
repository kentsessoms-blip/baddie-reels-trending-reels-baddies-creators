// Platform detection from a link URL. Add new platforms here — analytics and
// Smart Mode pick them up automatically.
const PLATFORMS = [
  ["tiktok", "TikTok", ["tiktok.com"]],
  ["douyin", "Douyin", ["douyin.com", "iesdouyin.com"]],
  ["wechat", "WeChat", ["wechat.com", "weixin.qq.com"]],
  ["whatsapp", "WhatsApp", ["wa.me", "whatsapp.com"]],
  ["telegram", "Telegram", ["t.me", "telegram.me"]],
  ["messenger", "Messenger", ["m.me", "messenger.com"]],
  ["threads", "Threads", ["threads.net", "threads.com"]],
  ["linkedin", "LinkedIn", ["linkedin.com"]],
  ["pinterest", "Pinterest", ["pinterest.com", "pin.it"]],
  ["reddit", "Reddit", ["reddit.com", "redd.it"]],
  ["instagram", "Instagram", ["instagram.com", "instagr.am"]],
  ["twitch", "Twitch", ["twitch.tv"]],
  ["youtube", "YouTube", ["youtube.com", "youtu.be"]],
  ["kick", "Kick", ["kick.com"]],
  ["snapchat", "Snapchat", ["snapchat.com"]],
  ["x", "X", ["x.com", "twitter.com"]],
  ["facebook", "Facebook", ["facebook.com", "fb.com"]],
  ["discord", "Discord", ["discord.gg", "discord.com"]],
  ["patreon", "Patreon", ["patreon.com"]],
  ["onlyfans", "OnlyFans", ["onlyfans.com"]],
  ["fansly", "Fansly", ["fansly.com"]],
];

export const PLATFORM_LABELS = Object.fromEntries(PLATFORMS.map(([key, label]) => [key, label]));

export function detectPlatform(url) {
  let host;
  try { host = new URL(url).hostname.replace(/^www\./, "").toLowerCase(); } catch { return "other"; }
  const hit = PLATFORMS.find(([, , domains]) => domains.some((d) => host === d || host.endsWith(`.${d}`)));
  return hit ? hit[0] : "other";
}

export function detectDevice() {
  const ua = navigator.userAgent || "";
  if (/iPad|Tablet/i.test(ua)) return "tablet";
  if (/Mobi|Android|iPhone/i.test(ua)) return "mobile";
  return "desktop";
}