// Voice minute top-up packs — single source of truth for pack definitions and
// the grant logic used by both payment webhooks (Stripe checkout.session.completed
// and the platform payments-webhook ORDER_APPROVED).
//
// Purchased minutes are added to VoiceAllowance.seconds_purchased and do NOT
// expire at the monthly reset — only the tier's free monthly allotment
// (seconds_included) resets. See voiceAllowance.loadOrCreateAllowance for the
// carry-over logic that preserves remaining purchased seconds across periods.

import { entitlementFor, findProfileForUser } from "./premiumTrial.ts";
import {
  loadVoiceConfig,
  loadOrCreateAllowance,
  currentBillingPeriod,
  tierIncludedSeconds,
} from "./voiceAllowance.ts";

// Server-authoritative pack definitions. The frontend never sends prices —
// only the SKU. The webhook grants the minutes defined here.
export const VOICE_PACKS: Record<string, { sku: string; label: string; minutes: number; price_cents: number; popular: boolean }> = {
  voice_starter: { sku: "voice_starter", label: "Starter Pack", minutes: 30, price_cents: 299, popular: false },
  voice_value: { sku: "voice_value", label: "Value Pack", minutes: 100, price_cents: 499, popular: true },
  voice_big: { sku: "voice_big", label: "Big Pack", minutes: 300, price_cents: 999, popular: false },
};

export function getVoicePack(sku: string) {
  return VOICE_PACKS[String(sku || "").toLowerCase()] || null;
}

// Grant purchased minutes to a member's voice allowance. Called by both
// webhooks after verified payment. Idempotent at the webhook layer via
// WebhookEvent; this function is the single writer for seconds_purchased.
export async function grantVoiceMinutes(base44: any, opts: {
  profile: any;
  sku: string;
}): Promise<{ status: string; minutes?: number }> {
  const profile = opts.profile;
  if (!profile) return { status: "no_matching_member" };
  const pack = getVoicePack(opts.sku);
  if (!pack) return { status: "unknown_pack" };

  const entitlement = await entitlementFor(base44, {
    userId: profile.created_by_id || "",
    profile,
  });
  const voiceConfig = await loadVoiceConfig(base44);
  const period = currentBillingPeriod(profile);
  const includedSeconds = tierIncludedSeconds(voiceConfig, entitlement.plan);
  const allowance = await loadOrCreateAllowance(
    base44,
    profile.id,
    profile.created_by_id || "",
    period.start,
    period.end,
    includedSeconds
  );
  if (!allowance) return { status: "allowance_error" };

  const addSeconds = Math.max(0, Math.floor(pack.minutes * 60));
  await base44.asServiceRole.entities.VoiceAllowance.updateMany(
    { id: String(allowance.id) },
    { $inc: { seconds_purchased: addSeconds } }
  );
  return { status: "granted", minutes: pack.minutes };
}

// Resolve a voice-pack ORDER_APPROVED / checkout event to the member's profile.
// Used by both webhooks.
export async function resolveProfileForVoicePack(base44: any, opts: {
  email?: string;
  userId?: string;
  customerId?: string;
}) {
  if (opts.userId) {
    return await findProfileForUser(base44, String(opts.userId));
  }
  if (opts.email) {
    const { profile } = await (await import("./premiumBilling.ts")).findProfileByEmail(base44, opts.email);
    if (profile) return profile;
  }
  if (opts.customerId) {
    return await (await import("./premiumBilling.ts")).findProfileByCustomerId(base44, opts.customerId);
  }
  return null;
}