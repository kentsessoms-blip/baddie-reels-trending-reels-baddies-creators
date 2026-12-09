// Turns a saved link URL into a real embeddable player, or null when the URL
// is not one of the four supported providers. Nothing is guessed: a link that
// does not match keeps rendering as an ordinary button.

export function parseEmbed(url) {
  if (!url || typeof url !== "string") return null;
  let parsed;
  try { parsed = new URL(url); } catch { return null; }
  const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
  const path = parsed.pathname;

  if (host === "youtube.com" || host === "m.youtube.com" || host === "youtu.be") {
    let id = "";
    if (host === "youtu.be") id = path.slice(1);
    else if (path.startsWith("/shorts/")) id = path.split("/")[2];
    else if (path.startsWith("/embed/")) id = path.split("/")[2];
    else id = parsed.searchParams.get("v") || "";
    if (!/^[\w-]{6,20}$/.test(id)) return null;
    return { provider: "youtube", src: `https://www.youtube.com/embed/${id}`, ratio: "16 / 9", title: "YouTube video" };
  }

  if (host === "tiktok.com" || host === "m.tiktok.com") {
    const match = path.match(/\/video\/(\d{6,25})/);
    if (!match) return null;
    return { provider: "tiktok", src: `https://www.tiktok.com/embed/v2/${match[1]}`, ratio: "9 / 16", title: "TikTok video" };
  }

  if (host === "open.spotify.com") {
    const match = path.match(/^\/(track|album|playlist|episode|artist)\/([\w]+)/);
    if (!match) return null;
    return { provider: "spotify", src: `https://open.spotify.com/embed/${match[1]}/${match[2]}`, ratio: match[1] === "track" ? "5 / 1" : "16 / 9", title: "Spotify player" };
  }

  if (host === "instagram.com") {
    const match = path.match(/^\/(p|reel|tv)\/([\w-]+)/);
    if (!match) return null;
    return { provider: "instagram", src: `https://www.instagram.com/${match[1]}/${match[2]}/embed`, ratio: "4 / 5", title: "Instagram post" };
  }

  return null;
}

// Which network a plain link belongs to, for the social icon row.
const SOCIAL_HOSTS = [
  ["instagram.com", "instagram"],
  ["tiktok.com", "tiktok"],
  ["youtube.com", "youtube"],
  ["youtu.be", "youtube"],
  ["x.com", "x"],
  ["twitter.com", "x"],
  ["facebook.com", "facebook"],
  ["snapchat.com", "snapchat"],
  ["pinterest.com", "pinterest"],
  ["twitch.tv", "twitch"],
  ["linkedin.com", "linkedin"],
  ["spotify.com", "spotify"],
  ["threads.net", "threads"],
];

export function socialKey(url) {
  if (!url) return null;
  try {
    const host = new URL(url).hostname.replace(/^www\./, "").toLowerCase();
    const hit = SOCIAL_HOSTS.find(([h]) => host === h || host.endsWith(`.${h}`));
    return hit ? hit[1] : null;
  } catch { return null; }
}