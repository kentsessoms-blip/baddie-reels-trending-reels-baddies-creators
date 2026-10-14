// Claim-wizard question set. Kept deliberately short: four questions plus a
// username, so a tapped card becomes a live profile in well under a minute.
export const VIBES = [
  { key: 'bold & glam', label: 'Bold & glam' },
  { key: 'soft & cute', label: 'Soft & cute' },
  { key: 'edgy & dark', label: 'Edgy & dark' },
  { key: 'clean & professional', label: 'Clean & professional' },
  { key: 'fun & playful', label: 'Fun & playful' },
];

// Keys must match the server's URL template table in buildClaimProfile.
export const SOCIAL_PLATFORMS = [
  { key: 'instagram', label: 'Instagram', emoji: '📸' },
  { key: 'tiktok', label: 'TikTok', emoji: '🎵' },
  { key: 'snapchat', label: 'Snapchat', emoji: '👻' },
  { key: 'youtube', label: 'YouTube', emoji: '▶' },
  { key: 'x', label: 'X', emoji: '✕' },
  { key: 'twitch', label: 'Twitch', emoji: '🎮' },
  { key: 'pinterest', label: 'Pinterest', emoji: '📌' },
  { key: 'threads', label: 'Threads', emoji: '🧵' },
  { key: 'kick', label: 'Kick', emoji: '👾' },
  { key: 'linkedin', label: 'LinkedIn', emoji: 'in' },
  { key: 'discord', label: 'Discord', emoji: '💬' },
  { key: 'lemon8', label: 'Lemon8', emoji: '🍋' },
];

export const MAX_SOCIALS = 4;

export function platformMeta(key) {
  return SOCIAL_PLATFORMS.find((p) => p.key === key) || null;
}

export function suggestUsername(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 24);
}