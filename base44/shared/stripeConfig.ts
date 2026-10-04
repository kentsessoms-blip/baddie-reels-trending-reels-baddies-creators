// Authoritative server-side Stripe price/SKU map.
// The frontend NEVER sends prices, product names, or amounts — only SKU keys.
// The server maps SKUs to amounts here. Client-supplied prices are always ignored.
//
// Kent must create matching products/prices in Stripe Test Mode for dashboard analytics.
// The code uses inline price_data with these server-side amounts, so it works immediately
// without pre-created Stripe Price IDs. To switch to Stripe Price IDs later, add a
// `price_id` field to each plan and use it in createCheckoutSession.

export const SUBSCRIPTION_PLANS = {
  // New customer-facing Premium plan: $10/month with AI text + Personal AI.
  // Legacy plans (basic/pro/vip) are grandfathered — existing subscribers keep
  // their plan and its features. New customers see Free + Premium only.
  premium_monthly: { sku: "premium_monthly", plan: "premium", interval: "month", amount: 1000, name: "BaddieLink Premium — Monthly" },
  basic_monthly: { sku: "basic_monthly", plan: "basic", interval: "month", amount: 500, name: "Baddie Basic — Monthly" },
  basic_yearly: { sku: "basic_yearly", plan: "basic", interval: "year", amount: 4800, name: "Baddie Basic — Yearly" },
  pro_monthly: { sku: "pro_monthly", plan: "pro", interval: "month", amount: 900, name: "Baddie Pro — Monthly" },
  pro_yearly: { sku: "pro_yearly", plan: "pro", interval: "year", amount: 8640, name: "Baddie Pro — Yearly" },
  vip_monthly: { sku: "vip_monthly", plan: "vip", interval: "month", amount: 1999, name: "Baddie VIP — Monthly" },
  vip_yearly: { sku: "vip_yearly", plan: "vip", interval: "year", amount: 19190, name: "Baddie VIP — Yearly" },
};

// The single physical product. Price is NOT hardcoded here — it is admin-configured
// via the BADDIE_TAP_CARD_PRICE_CENTS secret and read server-side at checkout.
// Checkout is blocked until that secret is set to a verified landed cost.
export const BADDIE_TAP_CARD_SKU = "card_baddie_tap";
export const BADDIE_TAP_CARD_TIER = "baddie-tap";
export const BADDIE_TAP_CARD_TEMPLATE = "baddie-tap-card";

export const PLAN_LABELS = {
  free: "Free",
  premium: "BaddieLink Premium",
  basic: "Baddie Basic",
  pro: "Baddie Pro",
  vip: "Baddie VIP",
};

export function getSubscriptionPlan(sku) {
  return SUBSCRIPTION_PLANS[sku] || null;
}

export function getPlanFromSku(sku) {
  const p = SUBSCRIPTION_PLANS[sku];
  return p ? p.plan : "free";
}

// Map a Stripe subscription's metadata back to a plan.
// subscription_data.metadata is set in createCheckoutSession with { sku, plan, interval }.
export function designVersion(design) {
  const d = design || {};
  const str = JSON.stringify({
    template: d.template, tier: d.tier, card_type: d.card_type,
    card_name: d.card_name, card_username: d.card_username, card_title: d.card_title,
    photo_url: d.photo_url, colors: d.colors, font: d.font, icons: d.icons,
    back: d.back, layout: d.layout,
  });
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
    hash &= hash;
  }
  return "v1_" + (hash >>> 0).toString(36);
}

export function getPlanFromSubscription(sub) {
  if (!sub) return { plan: "free", interval: null, sku: null };
  const md = sub.metadata || {};
  if (md.plan) return { plan: md.plan, interval: md.interval || null, sku: md.sku || null };
  // Fallback: match by price amount if metadata is missing (e.g. legacy subscriptions)
  const item = sub.items?.data?.[0];
  const amount = item?.price?.unit_amount;
  const match = Object.values(SUBSCRIPTION_PLANS).find((p) => p.amount === amount);
  return match ? { plan: match.plan, interval: match.interval, sku: match.sku } : { plan: "free", interval: null, sku: null };
}