// Baddie AI — server-side configuration + entitlement rules.
//
// One admin-editable row (AiConfig, config_key 'baddie_ai') is the source of
// truth for monthly allowances, rate limits, model routing and feature access.
// The values below are only DEFAULTS used to seed/merge that row, so nothing in
// the AI suite is limited by a constant buried in code: an admin can raise or
// lower every number from the AI console.

export const AI_ORG = 'baddietap';
export const AI_CONFIG_KEY = 'baddie_ai';

export const AI_DEFAULTS: Record<string, any> = {
  premium_monthly_actions: 300,
  free_monthly_actions: 0,
  warn_threshold_percent: 80,
  member_actions_per_hour: 40,
  member_actions_per_day: 120,
  visitor_questions_per_hour: 20,
  visitor_leads_per_hour: 5,
  lead_daily_cap: 25,
  cheap_model: 'gemini_3_8_flash',
  strong_model: 'claude-sonnet-5',
  strong_features: ['bio', 'events', 'receptionist'],
  feat_bio_designer: true,
  feat_content_writer: true,
  feat_event_discovery: true,
  feat_receptionist: true,
  feat_visitor_reports: true,
  receptionist_collect_leads: true,
  events_api_url: 'https://baddieclubs.com/api/events',
  events_api_enabled: true,
  moderation_auto_flag: true,
  require_events_consent: true,
  min_member_age: 18,
};

export const AI_FEATURES = ['bio', 'link_titles', 'captions', 'hooks', 'ideas', 'events'] as const;
const MODEL_CAPABLE_FEATURES = ['bio', 'link_titles', 'captions', 'hooks', 'ideas', 'events', 'receptionist'];
const NUMERIC_KEYS = [
  'premium_monthly_actions', 'free_monthly_actions', 'member_actions_per_hour',
  'member_actions_per_day', 'visitor_questions_per_hour', 'visitor_leads_per_hour',
  'lead_daily_cap', 'min_member_age',
];
const BOOLEAN_KEYS = [
  'feat_bio_designer', 'feat_content_writer', 'feat_event_discovery', 'feat_receptionist',
  'feat_visitor_reports', 'receptionist_collect_leads', 'events_api_enabled',
  'moderation_auto_flag', 'require_events_consent',
];

export function mergeAiConfig(row: any): Record<string, any> {
  const out: Record<string, any> = { ...AI_DEFAULTS };
  if (!row) return out;
  for (const key of NUMERIC_KEYS) {
    const n = Number(row[key]);
    if (Number.isFinite(n)) out[key] = Math.max(0, Math.floor(n));
  }
  const warn = Number(row.warn_threshold_percent);
  if (Number.isFinite(warn)) out.warn_threshold_percent = Math.min(100, Math.max(1, Math.floor(warn)));
  for (const key of BOOLEAN_KEYS) {
    if (typeof row[key] === 'boolean') out[key] = row[key];
  }
  for (const key of ['cheap_model', 'strong_model']) {
    if (typeof row[key] === 'string' && row[key].trim()) out[key] = row[key].trim().slice(0, 60);
  }
  if (Array.isArray(row.strong_features)) {
    out.strong_features = row.strong_features.filter((f: any) => MODEL_CAPABLE_FEATURES.includes(f));
  }
  if (typeof row.events_api_url === 'string' && /^https:\/\//.test(row.events_api_url)) {
    out.events_api_url = row.events_api_url.trim().slice(0, 300);
  }
  return out;
}

export async function loadAiConfig(base44: any) {
  const page = await base44.asServiceRole.entities.AiConfig.filter(
    { config_key: AI_CONFIG_KEY },
    { sort: '-created_date', limit: 1 },
  );
  const row = (page?.items || [])[0] || null;
  return { row, config: mergeAiConfig(row) };
}

// Seeds the single config row on first use, so a fresh app has working defaults
// before an admin ever opens the console.
export async function ensureAiConfig(base44: any) {
  const loaded = await loadAiConfig(base44);
  if (loaded.row) return loaded;
  try {
    const created = await base44.asServiceRole.entities.AiConfig.create({
      organization_id: AI_ORG,
      config_key: AI_CONFIG_KEY,
      ...AI_DEFAULTS,
      description: 'Baddie AI limits, routing and feature access. Edited from the admin AI console.',
    });
    return { row: created, config: mergeAiConfig(created) };
  } catch (_err) {
    return loaded;
  }
}

export function monthKey(nowMs: number = Date.now()): string {
  const d = new Date(nowMs);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function dayKey(nowMs: number = Date.now()): string {
  return new Date(nowMs).toISOString().slice(0, 10);
}

export function monthResetIso(nowMs: number = Date.now()): string {
  const d = new Date(nowMs);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)).toISOString();
}

// Feature → toggle key. The free card-activation setup wizard is a separate
// product flow (buildClaimProfile) and deliberately is NOT part of this suite.
export function featureToggleKey(feature: string): string {
  switch (feature) {
    case 'bio':
    case 'link_titles':
      return 'feat_bio_designer';
    case 'captions':
    case 'hooks':
    case 'ideas':
      return 'feat_content_writer';
    case 'events':
      return 'feat_event_discovery';
    case 'receptionist':
    case 'receptionist_lead':
      return 'feat_receptionist';
    default:
      return '';
  }
}

export function featureEnabled(config: any, feature: string): boolean {
  const key = featureToggleKey(feature);
  if (!key) return false;
  return config?.[key] !== false;
}

// Cheap tasks (captions, hooks, ideas, link titles) go to the cheap model;
// complex ones (profile bio, event synthesis, receptionist) go to the strong
// model. Which features count as "strong" is admin-editable.
export function modelForFeature(config: any, feature: string): { model: string; tier: string } {
  const strong = Array.isArray(config?.strong_features) && config.strong_features.includes(feature);
  return strong
    ? { model: config?.strong_model || AI_DEFAULTS.strong_model, tier: 'strong' }
    : { model: config?.cheap_model || AI_DEFAULTS.cheap_model, tier: 'cheap' };
}

export function monthlyLimitFor(config: any, entitlement: any): number {
  const limit = entitlement?.premium ? config?.premium_monthly_actions : config?.free_monthly_actions;
  const n = Number(limit);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

// Per-member moderation/consent state (suspension, events consent).
export async function loadMemberState(base44: any, userId: string) {
  const page = await base44.asServiceRole.entities.AiMemberState.filter(
    { user_id: String(userId) },
    { sort: '-created_date', limit: 1 },
  ).catch(() => null);
  const row = (page?.items || [])[0] || null;
  return {
    row,
    state: {
      ai_access: row?.ai_access || 'active',
      events_consent: row?.events_consent || 'unset',
      open_flags: Number(row?.open_flags || 0),
      total_flags: Number(row?.total_flags || 0),
      suspension_reason: row?.suspension_reason || '',
    },
  };
}

export async function saveMemberState(base44: any, userId: string, patch: Record<string, any>) {
  const { row } = await loadMemberState(base44, userId);
  const payload = { ...patch };
  if (row) return base44.asServiceRole.entities.AiMemberState.update(row.id, payload);
  return base44.asServiceRole.entities.AiMemberState.create({
    organization_id: AI_ORG,
    user_id: String(userId),
    ...payload,
  });
}

// The owner's receptionist opt-in for a specific profile: the assistant must be
// switched on AND owned by that profile. Used by the public receptionist and by
// the public profile read, so both agree on one answer.
export async function loadAssistantConfig(base44: any, profileId: string) {
  if (!profileId) return null;
  const page = await base44.asServiceRole.entities.PersonalAIConfig.filter(
    { profile_id: String(profileId), enabled: true },
    { sort: '-created_date', limit: 1 },
  ).catch(() => null);
  const row = (page?.items || [])[0] || null;
  if (!row) return null;
  return {
    id: row.id,
    assistant_name: String(row.assistant_name || 'Jasmine').slice(0, 40),
    custom_faq: Array.isArray(row.custom_faq) ? row.custom_faq.slice(0, 20) : [],
    permitted_link_sources: Array.isArray(row.permitted_link_sources) && row.permitted_link_sources.length
      ? row.permitted_link_sources
      : ['social', 'contact'],
    collect_leads: row.collect_leads !== false,
  };
}