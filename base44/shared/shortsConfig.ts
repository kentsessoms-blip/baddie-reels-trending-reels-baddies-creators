// Baddie Shorts configuration — server-side only.
//
// Every limit here is a CONSERVATIVE CONFIGURABLE DEFAULT, not an approved
// budget. Production enablement (uploads + public feed) requires owner review:
// the master switches default to OFF and `public_launch_enabled` stays false
// until an approved adult age-assurance mechanism is integrated and the
// moderation release-gate tests pass.

export const SHORTS_ORG_ID = "baddietap";
export const SHORTS_CONFIG_KEY = "baddie_shorts";

export const DEFAULT_SHORTS_CONFIG = {
  config_key: SHORTS_CONFIG_KEY,
  shorts_enabled: false,
  uploads_enabled: false,
  public_launch_enabled: false,
  manual_review_required: true,
  // BaddieVibes only: an automated first pass over the submitted video. A clearly
  // safe result publishes the vibe; anything flagged or unclear waits for a human.
  // Turning this off returns submissions to the plain manual gate below.
  ai_review_enabled: true,
  age_assurance_required: true,
  age_assurance_provider: "none",
  teen_environment_isolation: true,
  min_duration_seconds: 3,
  max_duration_seconds: 60,
  max_file_bytes: 262144000, // 250 MB
  max_caption_length: 2200,
  max_hashtags: 10,
  max_tagged_users: 5,
  daily_upload_limit: 5,
  concurrent_uploads: 1,
  max_account_storage_bytes: 5368709120, // 5 GB
  daily_playback_allowance: 500,
  monthly_provider_budget_cents: 20000, // $200 estimated cap, owner review required
  monthly_provider_spend_cents: 0,
  analytics_retention_days: 90,
  analytics_enabled: true,
};

const CONFIG_KEYS = Object.keys(DEFAULT_SHORTS_CONFIG);

export type ShortsConfig = typeof DEFAULT_SHORTS_CONFIG;

/** Loads the stored config and merges it over the safe defaults. */
export async function loadShortsConfig(base44: any): Promise<{ config: ShortsConfig; record_id: string | null }> {
  const rows = await base44.asServiceRole.entities.ShortsConfig.filter(
    { config_key: SHORTS_CONFIG_KEY },
    "-created_date",
    1
  );
  const stored: any = rows[0] || null;
  const config: any = { ...DEFAULT_SHORTS_CONFIG };
  if (stored) {
    for (const key of CONFIG_KEYS) {
      if (stored[key] !== undefined && stored[key] !== null) config[key] = stored[key];
    }
  }
  return { config: config as ShortsConfig, record_id: stored?.id || null };
}

export function isProviderBudgetExhausted(config: ShortsConfig): boolean {
  return Number(config.monthly_provider_spend_cents || 0) >= Number(config.monthly_provider_budget_cents || 0);
}

/** Limits safe to expose to a signed-in viewer (no spend internals). */
export function publicConfigView(config: ShortsConfig) {
  return {
    shorts_enabled: !!config.shorts_enabled,
    uploads_enabled: !!config.uploads_enabled,
    public_launch_enabled: !!config.public_launch_enabled,
    manual_review_required: !!config.manual_review_required,
    age_assurance_required: !!config.age_assurance_required,
    age_assurance_provider: config.age_assurance_provider,
    min_duration_seconds: Number(config.min_duration_seconds),
    max_duration_seconds: Number(config.max_duration_seconds),
    max_file_bytes: Number(config.max_file_bytes),
    max_caption_length: Number(config.max_caption_length),
    max_hashtags: Number(config.max_hashtags),
    max_tagged_users: Number(config.max_tagged_users),
    daily_upload_limit: Number(config.daily_upload_limit),
    max_account_storage_bytes: Number(config.max_account_storage_bytes),
    concurrent_uploads: Number(config.concurrent_uploads),
    analytics_enabled: !!config.analytics_enabled,
    analytics_retention_days: Number(config.analytics_retention_days),
    provider_budget_review_required: isProviderBudgetExhausted(config),
  };
}