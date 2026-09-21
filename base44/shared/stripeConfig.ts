// Authoritative server-side Stripe price/SKU map.
// The frontend NEVER sends prices, product names, or amounts — only SKU keys.
// The server maps SKUs to amounts here. Client-supplied prices are always ignored.
//
// Kent must create matching products/prices in Stripe Test Mode for dashboard analytics.
// The code uses inline price_data with these server-side amounts, so it works immediately
// without pre-created Stripe Price IDs. To switch to Stripe Price IDs later, add a
// `price_id` field to each plan and use it in createCheckoutSession.

export const SUBSCRIPTION_PLANS = {
  basic_monthly: { sku: "basic_monthly", plan: "basic", interval: "month", amount: 500, name: "Baddie Basic — Monthly" },
  basic_yearly: { sku: "basic_yearly", plan: "basic", interval: "year", amount: 4800, name: "Baddie Basic — Yearly" },
  pro_monthly: { sku: "pro_monthly", plan: "pro", interval: "month", amount: 999, name: "Baddie Pro — Monthly" },
  pro_yearly: { sku: "pro_yearly", plan: "pro", interval: "year", amount: 9590, name: "Baddie Pro — Yearly" },
  vip_monthly: { sku: "vip_monthly", plan: "vip", interval: "month", amount: 1999, name: "Baddie VIP — Monthly" },
  vip_yearly: { sku: "vip_yearly", plan: "vip", interval: "year", amount: 19190, name: "Baddie VIP — Yearly" },
};

export const CARD_DESIGN_PRICES = {
  "midnight-baddie": 1999, "hot-pink": 1999, "diamond-baddie": 2999,
  "pink-marble": 3499, "boss-baddie": 3499, "creator-baddie": 1999,
  "neon-signature": 2499, "black-glam": 2499, "leopard-luxe": 2999,
  "gold-noir": 3499, "hot-pink-chrome": 3499, "custom-photo": 2499,
  "business-logo": 1999,
};

export const CARD_TIER_PRICES = {
  qr: 1499,
  "classic-nfc": 1999,
  "custom-nfc": 2499,
  diamond: 2999,
  "premium-nfc": 3499,
};

export const CARD_TIER_LABELS = {
  qr: "Baddie QR Card",
  "classic-nfc": "Baddie Classic NFC",
  "custom-nfc": "Baddie Custom NFC",
  diamond: "Baddie Diamond NFC",
  "premium-nfc": "Baddie Premium NFC",
};

export const PLAN_LABELS = {
  free: "Free",
  basic: "Baddie Basic",
  pro: "Baddie Pro",
  vip: "Baddie VIP",
};

export function getSubscriptionPlan(sku) {
  return SUBSCRIPTION_PLANS[sku] || null;
}

export function getCardTierPrice(tier) {
  return CARD_TIER_PRICES[tier] || null;
}

export function getCardDesignPrice(template) {
  return CARD_DESIGN_PRICES[template] || null;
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