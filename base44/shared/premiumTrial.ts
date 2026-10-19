// BaddieLink 14-day Premium software trial — single source of truth (server-side only).
//
// Architecture reused, not replaced:
// - Accounts / plans / billing / org isolation stay exactly as they are:
//   BaddieProfile.subscription_plan ('free' | 'basic' | 'pro' | 'vip'),
//   is_pro, membership_comped, subscription_status, stripe_* and
//   organization_id ('baddietap') are the authoritative billing entitlement.
// - The trial NEVER writes those fields. It is an additive, server-timestamped
//   entitlement record (PremiumTrial) that grants the Premium-equivalent
//   existing paid tier while it is active, and simply stops applying at expiry.
//   A member who purchased (or was comped) a paid plan keeps their plan.
// - Wallet passes stay plan-gated (see walletUtils.checkEntitlement), so a trial
//   can never unlock Apple/Google Wallet issuance.
// - Verification is untouched: nothing here can set verified or membership_comped.
import { planLabel } from "./walletUtils.ts";
import { loadPremiumPromo } from "./premiumPromo.ts";

export const TRIAL_DAYS = 14;
export const TRIAL_ORG = "baddietap";
// Premium-equivalent EXISTING paid tier: the app's premium gates today are
// is_pro (Pro/VIP), so the trial maps to Baddie Pro. No new payment product,
// no price change, no plan redefinition.
export const TRIAL_PLAN = "premium";
// Every non-free plan value counts as Premium. basic/pro/vip are the retired
// ladder — no member holds them any more (migrateLegacyTiers consolidated them
// into premium), but a legacy row or a renewing legacy subscription must never
// lose its perks, so they stay recognized here.
export const PAID_PLANS = ["basic", "pro", "vip", "premium"];
// Exactly the presets the app already locks to Pro/VIP (ThemeStudio).
export const PREMIUM_THEME_PRESETS = ["neon", "luxury"];
// Self-serve activation window: a new registration may start its trial from the
// dashboard for this long. Older free accounts need the audited admin grant.
export const SELF_SERVE_WINDOW_DAYS = 30;
// The signup workflow grant is only valid for freshly created accounts, so the
// endpoint cannot be used to back-grant trials to settled accounts.
export const SIGNUP_GRANT_WINDOW_HOURS = 24;
// Wallet passes are intentionally NOT part of the trial scope.
export const WALLET_PASSES_INCLUDED = false;

const DAY_MS = 86400000;

export function trialKey(userId: string): string {
  return `premium_trial:${userId}`;
}

// The one rule every perk gate follows: a member is Premium when their tier is
// premium (or was comped), OR their subscription is active. A manually set tier
// and an admin-comped account get exactly the same perks as a paying member.
export function hasPaidEntitlement(profile: any): boolean {
  if (!profile) return false;
  if (profile.membership_comped === true) return true;
  if (profile.subscription_status === "active") return true;
  if (profile.subscription_plan && profile.subscription_plan !== "free") return true;
  return profile.is_pro === true;
}

export function trialEndsAt(startMs: number, days: number = TRIAL_DAYS): string {
  return new Date(startMs + days * DAY_MS).toISOString();
}

export function trialState(trial: any, nowMs: number = Date.now()) {
  if (!trial) return null;
  const endsMs = new Date(trial.ends_at).getTime();
  const revoked = trial.status === "revoked";
  const windowValid = Number.isFinite(endsMs);
  const expired = revoked || !windowValid || nowMs >= endsMs;
  const remainingMs = windowValid ? Math.max(0, endsMs - nowMs) : 0;
  return {
    exists: true,
    status: revoked ? "revoked" : expired ? "expired" : "active",
    active: !expired,
    source: trial.source,
    plan: trial.entitlement_plan || TRIAL_PLAN,
    started_at: trial.started_at,
    ends_at: trial.ends_at,
    expired_at: trial.expired_at || null,
    days_left: Math.ceil(remainingMs / DAY_MS),
    hours_left: Math.floor(remainingMs / 3600000),
    ms_left: remainingMs,
  };
}

export async function findProfileForUser(base44: any, userId: string, profileId?: string) {
  if (profileId) {
    const byId = await base44.asServiceRole.entities.BaddieProfile.get(String(profileId)).catch(() => null);
    if (byId) return byId;
  }
  const rows = await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: String(userId) });
  return (rows || [])[0] || null;
}

export async function loadTrial(base44: any, userId: string) {
  if (!userId) return null;
  const rows = await base44.asServiceRole.entities.PremiumTrial.filter({ user_id: String(userId) }, "-created_date", 10);
  const list = rows || [];
  if (!list.length) return null;
  // The earliest grant is the authoritative one.
  return list[list.length - 1];
}

// ---- First-1000 Vibes trial (Vibes-only, 30 days) ----
// Distinct from the full PremiumTrial above: this grant unlocks BaddieVibes
// (links, native upload, pin-to-top) but NOT AI or the member Store. It is a
// separate TrialClaim record, one per profile, capped at 1000 claims.
const VIBES_TRIAL_DAYS = 30;

export async function loadVibesTrial(base44: any, userId: string) {
  if (!userId) return null;
  const rows = await base44.asServiceRole.entities.TrialClaim.filter({ user_id: String(userId) }, "-claimed_at", 5);
  return (rows || [])[0] || null;
}

export function vibesTrialState(claim: any, nowMs: number = Date.now()) {
  if (!claim) return null;
  const endsMs = new Date(claim.expires_at).getTime();
  const expired = !Number.isFinite(endsMs) || nowMs >= endsMs;
  const remainingMs = Number.isFinite(endsMs) ? Math.max(0, endsMs - nowMs) : 0;
  return {
    exists: true,
    active: !expired,
    expired,
    source: claim.source,
    claimed_at: claim.claimed_at,
    expires_at: claim.expires_at,
    days_left: Math.ceil(remainingMs / DAY_MS),
    ms_left: remainingMs,
  };
}

// Persist the authoritative expiry the first time it is observed, so admin and
// member views read an honest post-expiry status instead of recomputing it.
export async function settleTrial(base44: any, trial: any, nowMs: number = Date.now()) {
  if (!trial || trial.status !== "active") return trial;
  const endsMs = new Date(trial.ends_at).getTime();
  if (!Number.isFinite(endsMs) || nowMs < endsMs) return trial;
  const patch = { status: "expired", expired_at: trial.ends_at };
  await base44.asServiceRole.entities.PremiumTrial.update(trial.id, patch).catch(() => null);
  return { ...trial, ...patch };
}

async function dropDuplicateTrials(base44: any, userId: string, keepId: string) {
  const rows = await base44.asServiceRole.entities.PremiumTrial.filter({ user_id: String(userId) }, "-created_date", 10);
  const duplicates = (rows || []).filter((r: any) => r.id !== keepId);
  for (const row of duplicates) {
    await base44.asServiceRole.entities.PremiumTrial.delete(row.id).catch(() => null);
  }
}

// Idempotent + repeat-trial guarded. One trial per member, ever.
// Refuses to create a trial for a member who already holds a paid/comped plan.
export async function startTrialForUser(base44: any, opts: {
  userId: string;
  email?: string;
  profileId?: string;
  source?: "signup" | "admin_grant";
  grantedBy?: string;
  reason?: string;
  nowMs?: number;
}) {
  const nowMs = opts.nowMs || Date.now();
  const userId = String(opts.userId || "");
  if (!userId) return { created: false, reason: "missing_user", trial: null };

  const existing = await loadTrial(base44, userId);
  if (existing) return { created: false, reason: "already_started", trial: existing };

  const profile = await findProfileForUser(base44, userId, opts.profileId);
  if (hasPaidEntitlement(profile)) return { created: false, reason: "already_paid", trial: null };
  const promo = await loadPremiumPromo(base44, nowMs);
  if (promo.active) return { created: false, reason: "promo_active", trial: null };

  const startedAt = new Date(nowMs).toISOString();
  const endsAt = trialEndsAt(nowMs, TRIAL_DAYS);
  let created: any = null;
  try {
    created = await base44.asServiceRole.entities.PremiumTrial.create({
      organization_id: TRIAL_ORG,
      trial_key: trialKey(userId),
      user_id: userId,
      user_email: opts.email ? String(opts.email).toLowerCase() : (profile?.email || ""),
      profile_id: profile?.id || "",
      entitlement_plan: TRIAL_PLAN,
      trial_days: TRIAL_DAYS,
      status: "active",
      source: opts.source || "signup",
      started_at: startedAt,
      ends_at: endsAt,
      granted_by: opts.grantedBy || "",
      grant_reason: opts.reason ? String(opts.reason).slice(0, 300) : "",
    });
  } catch (error) {
    // Concurrent retry: the other request won; return its record.
    const retry = await loadTrial(base44, userId);
    if (retry) return { created: false, reason: "already_started", trial: retry };
    throw error;
  }

  await dropDuplicateTrials(base44, userId, created.id);
  return { created: true, reason: "started", trial: created };
}

// The one entitlement decision used by every server-side privileged action.
export async function entitlementFor(base44: any, opts: {
  userId: string;
  profile?: any;
  nowMs?: number;
  trialRecord?: any;
}) {
  const nowMs = opts.nowMs || Date.now();
  const userId = String(opts.userId || "");
  const profile = opts.profile || await findProfileForUser(base44, userId);

  const paid = hasPaidEntitlement(profile);
  const promo = await loadPremiumPromo(base44, nowMs);
  let trial = opts.trialRecord === undefined ? await loadTrial(base44, userId) : opts.trialRecord;
  if (trial) trial = await settleTrial(base44, trial, nowMs);
  const state = trialState(trial, nowMs);

  const trialPremium = !paid && !!state?.active;
  const promoPremium = !paid && promo.active;
  const premium = paid || promoPremium || trialPremium;
  const paidPlan = PAID_PLANS.includes(profile?.subscription_plan) ? profile.subscription_plan : TRIAL_PLAN;

  // First-1000 Vibes trial: a narrower, Vibes-only 30-day grant. It unlocks
  // BaddieVibes (link embeds, native upload, pin-to-top) but NOT AI or the
  // member Store, which stay gated on `premium` (personal_ai below).
  const vibesClaim = await loadVibesTrial(base44, userId);
  const vibesTrial = vibesTrialState(vibesClaim, nowMs);
  const vibesTrialActive = !paid && !!vibesTrial?.active;
  const vibes_access = premium || vibesTrialActive;

  return {
    premium,
    vibes_access,
    source: paid ? "paid" : promoPremium ? "premium_promo" : trialPremium ? "trial" : vibesTrialActive ? "vibes_trial" : "free",
    plan: paid ? paidPlan : promoPremium || trialPremium ? TRIAL_PLAN : "free",
    plan_label: paid ? planLabel(paidPlan) : promoPremium ? "Premium free through Nov 18, 2026" : trialPremium ? "Premium trial" : "Free",
    promo,
    // Wallet passes stay gated on a purchased/comped plan.
    wallet_passes_included: WALLET_PASSES_INCLUDED,
    // Personal AI: Premium (paid + full trial) can configure and use a per-profile
    // assistant. A Vibes-trial-only member cannot — AI stays paid-Premium-only.
    personal_ai: premium,
    // Voice: 20 min (1200s) monthly shared per profile for Premium. 0 for Free.
    // Voice is "Coming soon" until a provider is configured (VoiceConfig).
    voice_minutes_monthly: premium ? 1200 : 0,
    eligible_for_trial: !trial && !paid && !promo.active,
    trial: state,
    vibes_trial: vibesTrial,
    profile_id: profile?.id || null,
    server_now: new Date(nowMs).toISOString(),
  };
}

// Display-only entitlement overlay. Never persisted: it lets premium surfaces
// render for an active trial and revert the instant the trial ends, while the
// stored billing fields (subscription_plan, stripe_*, membership_comped) stay
// exactly as billing wrote them. subscription_plan is deliberately left alone
// so plan-gated features (wallet passes) remain locked during a trial.
export function applyEntitlement(profile: any, entitlement: any) {
  if (!profile) return profile;
  if (entitlement?.premium) {
    return { ...profile, is_pro: true, entitlement_source: entitlement.source, entitlement_plan: entitlement.plan, vibes_access: !!entitlement.vibes_access };
  }
  if (entitlement?.vibes_access) {
    return { ...profile, entitlement_source: "vibes_trial", vibes_access: true };
  }
  return { ...profile, entitlement_source: "free", vibes_access: false };
}

// Paid-only link features (promo cards + link subtitles) are removed from the
// payload for a non-premium owner: the records stay in the database untouched,
// they simply are not served until the member upgrades.
export function restrictLinksForEntitlement(links: any[] | null, entitlement: any) {
  const list = links || [];
  if (entitlement?.premium) return list;
  return list
    .filter((link: any) => link.category !== "promo")
    .map((link: any) => {
      const copy = { ...link };
      delete copy.subtitle;
      delete copy.promo_headline;
      delete copy.promo_supporting_line;
      delete copy.promo_button_label;
      delete copy.promo_button_action;
      delete copy.promo_button_url;
      return copy;
    });
}