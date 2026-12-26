// Shared Live Studio draft rules, identical across both brands.
// This is planning only: no subscription entitlement or provider permission is asserted.
export const DESTINATIONS = [
  { id: 'youtube', label: 'YouTube', initials: 'YT', note: 'Live-enabled account' },
  { id: 'facebook', label: 'Facebook', initials: 'FB', note: 'Eligible profile or page' },
  { id: 'instagram', label: 'Instagram', initials: 'IG', note: 'Eligible Live account; vertical format' },
  { id: 'tiktok', label: 'TikTok', initials: 'TT', note: 'LIVE and external encoder access' },
  { id: 'twitch', label: 'Twitch', initials: 'TV', note: 'Streaming account' },
  { id: 'x', label: 'X', initials: 'X', note: 'Eligible broadcasting account' },
  { id: 'kick', label: 'Kick', initials: 'K', note: 'Streaming account' },
  { id: 'linkedin', label: 'LinkedIn', initials: 'IN', note: 'Approved LinkedIn Live access; schedule event' },
  { id: 'rumble', label: 'Rumble', initials: 'RU', note: 'Commentary; destination access to verify' },
  { id: 'vimeo', label: 'Vimeo Livestream', initials: 'VI', note: 'Professional streams; live plan required' },
  { id: 'amazon', label: 'Amazon Live', initials: 'AM', note: 'Eligible shopping creator; access to verify' },
  { id: 'dailymotion', label: 'Dailymotion Live', initials: 'DM', note: 'Publisher live access to verify' },
  { id: 'bilibili', label: 'Bilibili Live', initials: 'BL', note: 'Gaming; regional requirements to verify' },
  { id: 'douyu', label: 'Douyu', initials: 'DY', note: 'Gaming; regional requirements to verify' },
  { id: 'huya', label: 'Huya', initials: 'HY', note: 'Esports; regional requirements to verify' },
  { id: 'soop', label: 'SOOP', initials: 'SO', note: 'Korean creator platform; access to verify' },
  { id: 'nimo', label: 'Nimo TV', initials: 'NI', note: 'Gaming; regional requirements to verify' },
  { id: 'naver', label: 'Naver TV', initials: 'NV', note: 'Korean video; live access to verify' },
  { id: 'picarto', label: 'Picarto', initials: 'PI', note: 'Art and creative streams; access to verify' },
  { id: 'mixcloud', label: 'Mixcloud Live', initials: 'MX', note: 'DJs and audio creators; license and live access to verify' },
  { id: 'custom', label: 'Custom RTMP', initials: 'RT', note: 'Approved external endpoint; credentials never saved in this planner' },
];
export const LIVE_PACKAGES = {
  elite: { label: 'Elite', price: 24.99, destinations: 3 },
  broadcast: { label: 'Broadcast Pro', price: 49.99, destinations: 6 },
};
export const DEFAULT_DRAFT = { title: '', plan: 'elite', destinations: [], format: 'landscape', audience: 'public', minutes: 30, pinnedLabel: '', pinnedUrl: '', };
export function safeHttps(value) {
  if (typeof value !== 'string' || value.trim().length > 500) return '';
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password && parsed.hostname.includes('.') ? parsed.href : '';
  } catch { return ''; }
}
export function normalizeDraft(input = {}) {
  input = input && typeof input === 'object' ? input : {};
  const plan = Object.hasOwn(LIVE_PACKAGES, input.plan) ? input.plan : DEFAULT_DRAFT.plan;
  const audience = input.audience === 'members' ? 'members' : 'public';
  const ids = Array.isArray(input.destinations) ? input.destinations : [];
  const targets = [...new Set(ids)].filter(id => DESTINATIONS.some(d => d.id === id));
  const minutes = Math.max(5, Math.min(240, Math.round(Number(input.minutes) || 30)));
  return { title: String(input.title || '').slice(0, 100), plan, audience, minutes,
    destinations: audience === 'members' ? [] : targets.slice(0, LIVE_PACKAGES[plan].destinations),
    format: input.format === 'portrait' ? 'portrait' : 'landscape',
    pinnedLabel: String(input.pinnedLabel || '').slice(0, 60), pinnedUrl: String(input.pinnedUrl || '').slice(0, 500) };
}
export function toggleDestination(draft, id) {
  const current = normalizeDraft(draft);
  if (current.audience === 'members' || !DESTINATIONS.some(d => d.id === id)) return current;
  return normalizeDraft({ ...current, destinations: current.destinations.includes(id) ? current.destinations.filter(x => x !== id) : [...current.destinations, id] });
}
export function estimateLiveCredits(draft) { const d=normalizeDraft(draft); return d.minutes * (5 + 4*d.destinations.length); }
export function exportDraft(draft, brand) {
  const d = normalizeDraft(draft);
  return { version: 1, brand, status: 'planning_only', title: d.title.trim(), audience: d.audience,
    proposed_package: LIVE_PACKAGES[d.plan].label, format: d.format, minutes: d.minutes,
    planned_external_channels: d.destinations, destination_minutes: d.minutes * d.destinations.length,
    pinned_link: d.pinnedLabel.trim() && safeHttps(d.pinnedUrl) ? { label: d.pinnedLabel.trim(), url: safeHttps(d.pinnedUrl) } : null };
}

