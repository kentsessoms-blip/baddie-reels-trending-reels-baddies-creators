// Shared Stripe Connect plumbing for creator tips.
//
// Money rules kept here so every function agrees:
// - Tips are destination charges on the creator's Express account, so the money
//   lands in the creator's balance and the admin-configured platform fee is
//   collected as an application fee.
// - Stripe's processing fee on a destination charge is charged to the platform,
//   so the platform net is the application fee minus Stripe's fee.
// - Nothing here decides that a payment happened. Only the webhook does, after
//   verifying the event signature and the exact amount and currency.
import Stripe from "npm:stripe@14.25.0";
import { secrets } from "base44:runtime";

export const TIP_CONFIG_KEY = "creator_tips";
export const TIP_TERMS_VERSION = "tips-2026-12";
export const TIP_MAX_MESSAGE = 200;

export const TIP_TERMS =
  "Tips are voluntary payments that support a creator directly. They are not charitable donations, they are not tax-deductible, and they do not buy goods, services, equity or a verified badge.";

export const TIP_DEFAULTS = {
  config_key: TIP_CONFIG_KEY,
  currency: "usd",
  presets_cents: [300, 500, 1000, 2500],
  min_cents: 100,
  max_cents: 50000,
  platform_fee_bps: 0,
  fee_configured: false,
  terms_accepted: false,
  terms_version: TIP_TERMS_VERSION,
  test_mode: true,
  live_enabled: false,
};

export const ACCOUNT_STATUS_LABEL = {
  not_started: "Not started",
  pending: "Pending verification",
  active: "Active",
  restricted: "Restricted",
  disabled: "Disabled",
};

function readSecret(name) {
  try {
    return secrets.get(name) || "";
  } catch (error) {
    return "";
  }
}

export function stripeKey() {
  return readSecret("STRIPE_SECRET_KEY");
}

// 'live' or 'test' is decided by the key itself, never by the caller.
export function stripeKeyMode() {
  const key = stripeKey();
  if (!key) return "missing";
  return key.startsWith("sk_live_") || key.startsWith("rk_live_") ? "live" : "test";
}

export function stripeClient() {
  const key = stripeKey();
  if (!key) throw new Error("Stripe is not connected yet");
  return new Stripe(key);
}

export function appOrigin(req) {
  const header = String(req?.headers?.get("x-base44-app-url") || "").trim();
  return (header || "https://baddie.id").replace(/\/+$/, "");
}

export function tipConfigView(record) {
  const merged = { ...TIP_DEFAULTS, ...(record || {}) };
  const presets = Array.isArray(merged.presets_cents) && merged.presets_cents.length
    ? merged.presets_cents.map((value) => Math.round(Number(value) || 0)).filter((value) => value > 0)
    : TIP_DEFAULTS.presets_cents;
  const min = Math.max(50, Math.round(Number(merged.min_cents) || TIP_DEFAULTS.min_cents));
  const max = Math.max(min, Math.round(Number(merged.max_cents) || TIP_DEFAULTS.max_cents));
  return {
    ...merged,
    currency: String(merged.currency || "usd").toLowerCase().slice(0, 3),
    presets_cents: presets.filter((value) => value >= min && value <= max).slice(0, 6),
    min_cents: min,
    max_cents: max,
    platform_fee_bps: Math.min(5000, Math.max(0, Math.round(Number(merged.platform_fee_bps) || 0))),
  };
}

export async function loadTipConfig(base44) {
  const rows = await base44.asServiceRole.entities.TipPlatformConfig.filter(
    { config_key: TIP_CONFIG_KEY },
    "-created_date",
    1,
  );
  return tipConfigView(rows[0] || null);
}

// Whether a tip can be started at all, and why not when it cannot.
export function tipReadiness(config, keyMode) {
  const live = keyMode === "live";
  if (keyMode === "missing") {
    return { allowed: false, live: false, reason: "stripe_key_missing", message: "Stripe is not connected yet. The owner needs to add the Stripe key." };
  }
  if (!config.fee_configured) {
    return { allowed: false, live, reason: "fee_not_configured", message: "Tips are not open yet: the platform fee has not been configured." };
  }
  if (!config.terms_accepted) {
    return { allowed: false, live, reason: "terms_not_accepted", message: "Tips are not open yet: the tip terms have not been accepted." };
  }
  if (live && !config.live_enabled) {
    return { allowed: false, live, reason: "live_disabled", message: "Live tips are switched off. The owner has to enable live money first." };
  }
  if (!live && !config.test_mode) {
    return { allowed: false, live, reason: "test_mode_disabled", message: "Test mode is switched off." };
  }
  return { allowed: true, live, reason: "ready", message: "" };
}

export function splitTip(amountCents, bps) {
  const amount = Math.max(0, Math.round(Number(amountCents) || 0));
  const safeBps = Math.min(5000, Math.max(0, Math.round(Number(bps) || 0)));
  const platformFee = Math.min(amount, Math.round((amount * safeBps) / 10000));
  return { amount, platform_fee_cents: platformFee, creator_net_cents: amount - platformFee };
}

// Maps a live Stripe account object to the status a creator sees.
export function accountStatus(account) {
  if (!account) {
    return { status: "not_started", charges_enabled: false, payouts_enabled: false, details_submitted: false, requirements_due: [], disabled_reason: "" };
  }
  const requirements = account.requirements || {};
  const due = [
    ...(requirements.currently_due || []),
    ...(requirements.past_due || []),
    ...(requirements.pending_verification || []),
  ].slice(0, 20);
  const disabledReason = String(requirements.disabled_reason || "");
  let status = "pending";
  if (disabledReason) status = "disabled";
  else if (account.charges_enabled && account.payouts_enabled) status = "active";
  else if (!account.details_submitted) status = "pending";
  else status = "restricted";
  return {
    status,
    charges_enabled: !!account.charges_enabled,
    payouts_enabled: !!account.payouts_enabled,
    details_submitted: !!account.details_submitted,
    requirements_due: due,
    disabled_reason: disabledReason,
  };
}

// The same shape, read back from our stored record.
export function storedAccountView(row) {
  if (!row) {
    return { status: "not_started", charges_enabled: false, payouts_enabled: false, details_submitted: false, requirements_due: [], disabled_reason: "" };
  }
  return {
    status: row.status || "pending",
    charges_enabled: !!row.charges_enabled,
    payouts_enabled: !!row.payouts_enabled,
    details_submitted: !!row.details_submitted,
    requirements_due: Array.isArray(row.requirements_due) ? row.requirements_due : [],
    disabled_reason: row.disabled_reason || "",
  };
}

// A tip button only works when Stripe itself says both charges and payouts are on.
export function eligibleForTips(row) {
  return !!row && row.status === "active" && row.charges_enabled === true && row.payouts_enabled === true;
}