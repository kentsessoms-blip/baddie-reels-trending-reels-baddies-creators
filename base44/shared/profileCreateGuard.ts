// Create-time invariants for BaddieProfile (run by the EnforceProfileBio
// workflow through clampProfileBio). Members may create their own profile
// directly, and only admins may update one, so a privileged value present on
// a record that has never been modified since creation can only have come
// from the create payload. Those values are reset. Pure; unit-tested.

import { isReservedUsername } from './reservedUsernames.ts';

export const NEW_PROFILE_WINDOW_MS = 10 * 60 * 1000;
const PAID_PLANS = ["premium", "basic", "pro", "vip"];

export function isNewProfile(profile: any, now: number = Date.now()): boolean {
  const created = Date.parse(String(profile?.created_date || ""));
  return Number.isFinite(created) && now - created >= 0 && now - created <= NEW_PROFILE_WINDOW_MS;
}

export function isUntouchedSinceCreate(profile: any): boolean {
  const created = Date.parse(String(profile?.created_date || ""));
  const updated = Date.parse(String(profile?.updated_date || profile?.created_date || ""));
  return Number.isFinite(created) && Number.isFinite(updated) && Math.abs(updated - created) < 2000;
}

export function createTimePatch(profile: any, opts: { trustedCreator: boolean; duplicateHandle: boolean }): Record<string, any> {
  const patch: Record<string, any> = {};
  const untouched = isUntouchedSinceCreate(profile);
  if (untouched && profile?.verified === true) patch.verified = false;
  if (untouched && !opts.trustedCreator) {
    if (profile?.is_pro === true) patch.is_pro = false;
    if (profile?.membership_comped === true) patch.membership_comped = false;
    if (PAID_PLANS.includes(profile?.subscription_plan)) patch.subscription_plan = "free";
    for (const key of ["subscription_status", "subscription_interval", "stripe_customer_id", "stripe_subscription_id"]) {
      if (profile?.[key]) patch[key] = null;
    }
  }
  if (profile?.id && (opts.duplicateHandle || (untouched && isReservedUsername(profile.username)))) {
    const safePrefix = String(profile.username || 'member').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 22);
    patch.username = `${safePrefix || 'member'}_${String(profile.id).slice(-6)}`;
  }
  return patch;
}