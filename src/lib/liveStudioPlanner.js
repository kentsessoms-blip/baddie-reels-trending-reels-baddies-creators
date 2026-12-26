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
  { id: 'linkedin', label: 'LinkedIn', initials: 'IN', note: 'Approved LinkedIn Live access' },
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
export function exportDraft(draft, brand) {
  const d = normalizeDraft(draft);
  return { version: 1, brand, status: 'planning_only', title: d.title.trim(), audience: d.audience,
    proposed_package: LIVE_PACKAGES[d.plan].label, format: d.format, minutes: d.minutes,
    planned_external_channels: d.destinations, destination_minutes: d.minutes * d.destinations.length,
    pinned_link: d.pinnedLabel.trim() && safeHttps(d.pinnedUrl) ? { label: d.pinnedLabel.trim(), url: safeHttps(d.pinnedUrl) } : null };
}

