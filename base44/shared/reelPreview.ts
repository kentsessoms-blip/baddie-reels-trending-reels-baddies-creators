// The link card for a shared BaddieVibes link, built as plain HTML.
//
// Instagram, TikTok, iMessage, WhatsApp and the other unfurlers read a link's
// title and image out of the HTML the server returns — they never run the app's
// JavaScript — so a vibe's own thumbnail and title can only reach them from a
// server response. This module builds that response; the endpoint in front of it
// decides which vibe may be described at all (see isPubliclyShareableReel), and
// passes null for everything else so the plain brand card is shown instead.

const BRAND_TITLE = 'BaddieLink - Your Link. Your Look. Your World.';
const BRAND_DESCRIPTION =
  'BaddieVibes on BaddieLink: short videos from creators. Watch, share and join the network.';
const BRAND_IMAGE =
  'https://media.base44.com/images/public/6ab041b4a106539f0880807e/6a83ecc26_baddilinkhero1.png';
const BRAND_ALT = 'BaddieLink, free link in bio for creators';
const CAPTION_LIMIT = 160;

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escapeHtml(value: any): string {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ESCAPES[char]);
}

/** The still for the card: the video's own frame wherever the vibe has one. */
function cardImage(vibe: any): string {
  const playbackId = vibe?.playback?.kind === 'mux' ? String(vibe.playback.playback_id || '').trim() : '';
  if (playbackId) {
    // Mux serves any still of the asset, cropped to the card's shape.
    return `https://image.mux.com/${playbackId}/thumbnail.jpg?width=1200&height=630&fit_mode=smartcrop`;
  }
  const stored = String(vibe?.thumbnail || '').trim();
  if (stored) return stored;
  return String(vibe?.creator?.photo_url || '').trim() || BRAND_IMAGE;
}

function cardTitle(vibe: any): string {
  if (!vibe) return BRAND_TITLE;
  const title = String(vibe.title || '').trim();
  const handle = vibe.creator?.username ? `@${vibe.creator.username}` : '';
  if (title && handle) return `${title} | ${handle}`;
  return title || (handle ? `${handle} on BaddieVibes` : BRAND_TITLE);
}

function cardDescription(vibe: any): string {
  if (!vibe) return BRAND_DESCRIPTION;
  const caption = String(vibe.caption || '').trim();
  const handle = vibe.creator?.username ? `@${vibe.creator.username}` : '';
  if (caption) return caption.length > CAPTION_LIMIT ? `${caption.slice(0, CAPTION_LIMIT - 3)}...` : caption;
  return handle ? `A BaddieVibe from ${handle}. Watch the video on BaddieLink.` : BRAND_DESCRIPTION;
}

/**
 * The whole card. `vibe` is the already-resolved public vibe or null; the card
 * then opens `sharePage` (the /vibe/{id} page), which stays canonical, while
 * `sharedUrl` is the link that was actually posted.
 */
export function reelCardHtml({ vibe, sharedUrl, sharePage }: { vibe: any; sharedUrl: string; sharePage: string }): string {
  const title = cardTitle(vibe);
  const description = cardDescription(vibe);
  const image = vibe ? cardImage(vibe) : BRAND_IMAGE;
  const imageAlt = vibe ? `${title} video thumbnail` : BRAND_ALT;
  const videoUrl = vibe?.playback?.kind === 'file' ? String(vibe.playback.file_url || '').trim() : '';

  const tags = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}">`,
    // The card is a hand-off to the real page; the share page stays canonical.
    '<meta name="robots" content="noindex, follow">',
    `<link rel="canonical" href="${escapeHtml(sharePage)}">`,
    '<meta property="og:site_name" content="BaddieLink">',
    '<meta property="og:type" content="video.other">',
    `<meta property="og:url" content="${escapeHtml(sharedUrl)}">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:image" content="${escapeHtml(image)}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${escapeHtml(imageAlt)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${escapeHtml(title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(description)}">`,
    `<meta name="twitter:image" content="${escapeHtml(image)}">`,
  ];
  if (videoUrl) {
    tags.push(
      `<meta property="og:video:secure_url" content="${escapeHtml(videoUrl)}">`,
      '<meta property="og:video:type" content="video/mp4">'
    );
  }

  return `<!doctype html>
<html lang="en">
<head>
${tags.join('\n')}
<meta http-equiv="refresh" content="0; url=${escapeHtml(sharePage)}">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b12;color:#f7f5f3;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}a{color:#ff2e96}</style>
</head>
<body>
<p>Opening this BaddieVibe&hellip; <a href="${escapeHtml(sharePage)}">Open it now</a></p>
<script>location.replace(${JSON.stringify(sharePage)});</script>
</body>
</html>`;
}