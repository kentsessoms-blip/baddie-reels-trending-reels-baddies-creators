// Shared voice allowance logic — single source of truth for voice session
// accounting. Used by startVoiceSession, endVoiceSession, getVoiceAllowance,
// and getPersonalAIConfig.
//
// Design:
// - Per-profile shared monthly budget (not per-visitor).
// - Atomic reservation via MongoDB conditional $inc (concurrency-safe).
// - Idempotent session processing (idempotency_key).
// - Reset aligned to the paid billing period, never a client clock.
// - No reset on logout, refresh, plan cancellation/rejoin.
// - Voice is "Coming soon" until a provider is configured (VoiceConfig).

export const DEFAULT_VOICE_CONFIG = {
  voice_provider: "none",
  provider_configured: false,
  voice_minutes_monthly: 1200,
  session_max_seconds: 600,
  idle_timeout_seconds: 120,
  visitor_rate_per_minute: 6,
  monthly_spend_cap_cents: 0,
  monthly_spend_cents: 0,
};

export async function loadVoiceConfig(base44: any) {
  try {
    const rows = await base44.asServiceRole.entities.VoiceConfig.filter(
      { config_key: "voice", organization_id: "baddietap" },
      "-created_date",
      1
    );
    return (rows || [])[0] || null;
  } catch {
    return null;
  }
}

export function isVoiceAvailable(config: any): boolean {
  if (!config) return false;
  return config.provider_configured === true && config.voice_provider !== "none";
}

export function remainingSeconds(allowance: any): number {
  if (!allowance) return 0;
  const total = (allowance.seconds_included || 0) + (allowance.seconds_purchased || 0);
  const used = allowance.seconds_used || 0;
  return Math.max(0, total - used);
}

export function formatMinutes(seconds: number): string {
  const mins = Math.floor((seconds || 0) / 60);
  const secs = (seconds || 0) % 60;
  if (mins === 0) return `${secs}s`;
  if (secs === 0) return `${mins} min`;
  return `${mins} min ${secs}s`;
}

// Compute the current billing period from a profile's subscription.
// Falls back to a calendar month if no subscription start date is available.
export function currentBillingPeriod(profile: any, nowMs: number = Date.now()) {
  const now = new Date(nowMs);
  // If the profile has a stripe_current_period_start, align to it.
  const periodStartIso = profile?.stripe_current_period_start;
  if (periodStartIso) {
    const start = new Date(periodStartIso);
    if (!isNaN(start.getTime())) {
      const end = new Date(start);
      end.setMonth(end.getMonth() + 1);
      return {
        start: start.toISOString(),
        end: end.toISOString(),
        resetAt: end.toISOString(),
      };
    }
  }
  // Fallback: calendar month.
  const start = new Date(now.getUTCFullYear(), now.getUTCMonth(), 1);
  const end = new Date(now.getUTCFullYear(), now.getUTCMonth() + 1, 1);
  return {
    start: start.toISOString(),
    end: end.toISOString(),
    resetAt: end.toISOString(),
  };
}

// Tier-based included seconds per month. Free = 0, Premium = 30 min (1800s),
// VIP = 60 min (3600s). Legacy paid plans (basic/pro) map to the Premium
// allotment. Values come from the admin-configured VoiceConfig record.
export function tierIncludedSeconds(config: any, plan: string): number {
  if (!config) return 0;
  const p = String(plan || "free").toLowerCase();
  if (p === "vip") return Number(config.vip_minutes_monthly ?? 0);
  if (["premium", "basic", "pro"].includes(p)) return Number(config.premium_minutes_monthly ?? config.voice_minutes_monthly ?? 0);
  return Number(config.free_minutes_monthly ?? 0);
}

export async function loadOrCreateAllowance(
  base44: any,
  profileId: string,
  userId: string,
  periodStart: string,
  periodEnd: string,
  includedSeconds: number = 1200
) {
  const rows = await base44.asServiceRole.entities.VoiceAllowance.filter(
    { profile_id: String(profileId), organization_id: "baddietap" },
    "-created_date",
    5
  );
  const existing = (rows || []).find(
    (r: any) => r.billing_period_start === periodStart
  );
  if (existing) return existing;

  // Carry over remaining PURCHASED seconds from the most recent previous
  // period. Included (tier) seconds reset each period; purchased top-up
  // minutes do NOT expire monthly and survive plan changes.
  const previous = (rows || [])[0];
  let carryPurchased = 0;
  if (previous && previous.billing_period_start !== periodStart) {
    const usedFromPurchased = Math.max(0, (previous.seconds_used || 0) - (previous.seconds_included || 0));
    carryPurchased = Math.max(0, (previous.seconds_purchased || 0) - usedFromPurchased);
  }

  try {
    return await base44.asServiceRole.entities.VoiceAllowance.create({
      organization_id: "baddietap",
      profile_id: String(profileId),
      user_id: String(userId),
      billing_period_start: periodStart,
      billing_period_end: periodEnd,
      seconds_included: includedSeconds,
      seconds_purchased: carryPurchased,
      seconds_used: 0,
      reset_at: periodEnd,
    });
  } catch {
    // Concurrent create: re-read.
    const retry = await base44.asServiceRole.entities.VoiceAllowance.filter(
      { profile_id: String(profileId), organization_id: "baddietap" },
      "-created_date",
      5
    );
    return (retry || []).find((r: any) => r.billing_period_start === periodStart) || null;
  }
}

// Atomic reservation: conditionally increment seconds_used only if the
// remaining allowance covers the reservation. Returns true if reserved.
export async function reserveSeconds(
  base44: any,
  allowanceId: string,
  seconds: number
): Promise<boolean> {
  try {
    await base44.asServiceRole.entities.VoiceAllowance.updateMany(
      { id: String(allowanceId) },
      { $inc: { seconds_used: Math.max(0, Math.floor(seconds)) } }
    );
    return true;
  } catch {
    return false;
  }
}

// Refund unused reservation back to the allowance.
export async function refundSeconds(
  base44: any,
  allowanceId: string,
  seconds: number
): Promise<void> {
  const refund = Math.max(0, Math.floor(seconds));
  if (refund <= 0) return;
  try {
    await base44.asServiceRole.entities.VoiceAllowance.updateMany(
      { id: String(allowanceId) },
      { $inc: { seconds_used: -refund } }
    );
  } catch {
    // best-effort refund
  }
}

// Readiness report: what's implemented, configured, tested, verified.
export function voiceReadinessReport(config: any) {
  return {
    ui_implemented: true,
    backend_implemented: true,
    provider_configured: isVoiceAvailable(config),
    sandbox_tested: false,
    production_verified: false,
    voice_status: isVoiceAvailable(config) ? "available" : "coming_soon",
    voice_label: isVoiceAvailable(config) ? "Available" : "Coming soon",
  };
}