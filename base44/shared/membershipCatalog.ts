// Versioned catalog: never change a grandfathered Premium/legacy subscription.
// New sales are explicitly disabled until the deployment's payment setup is verified.
export const MEMBERSHIP_PLUS_LABEL = "VIP";
export const MEMBERSHIP_PLUS_SKUS = {
  member_vip_monthly: { sku: "member_vip_monthly", plan: "premium", interval: "month", amount: 999, name: "BaddieLink VIP — Monthly" },
  member_vip_yearly: { sku: "member_vip_yearly", plan: "premium", interval: "year", amount: 9900, name: "BaddieLink VIP — Annual" },
} as const;

export function membershipCheckoutPlan(sku: unknown) {
  if (typeof sku !== "string" || !Object.hasOwn(MEMBERSHIP_PLUS_SKUS, sku)) return null;
  return MEMBERSHIP_PLUS_SKUS[sku as keyof typeof MEMBERSHIP_PLUS_SKUS];
}

export function membershipLaunchEnabled(flag: unknown, paymentsConfigured: boolean) {
  return flag === "true" && paymentsConfigured === true;
}

export function membershipRows(value: any): any[] {
  return Array.isArray(value) ? value : Array.isArray(value?.items) ? value.items : [];
}

export function memberHasPaidPlan(profile: any) {
  return !!profile && (profile.membership_comped === true || profile.is_pro === true ||
    (profile.subscription_plan && profile.subscription_plan !== "free") ||
    ["active", "trialing", "past_due", "incomplete"].includes(profile.subscription_status));
}

// Only services already covered by the existing Premium entitlement can be sold
// as VIP. Elite and other not-yet-verified features remain explicitly planned.
export function membershipCatalog(enabled: boolean) {
  return {
    checkout_enabled: enabled,
    currency: "USD",
    tiers: [
      { key: "free", name: "Free", monthly_cents: 0, yearly_cents: 0, available: true,
        features: ["Digital creator profile and QR", "5 active bio links", "Basic themes and analytics", "Reels discovery", "Existing NFC and QR sharing"] },
      { key: "plus", name: MEMBERSHIP_PLUS_LABEL, monthly_cents: MEMBERSHIP_PLUS_SKUS.member_vip_monthly.amount,
        yearly_cents: MEMBERSHIP_PLUS_SKUS.member_vip_yearly.amount, available: enabled,
        skus: { month: MEMBERSHIP_PLUS_SKUS.member_vip_monthly.sku, year: MEMBERSHIP_PLUS_SKUS.member_vip_yearly.sku },
        features: ["Everything in Free", "Unlimited active links", "Premium themes and analytics", "AI text tools", "Link scheduling, lead capture and payment links", "Expanded content tools where supported"] },
      { key: "elite", name: "Elite", monthly_cents: 2499, yearly_cents: 24900, available: false,
        features: ["All VIP features", "Advanced AI and expanded content limits (planned)", "Brand marketplace and priority support (planned)", "Custom domain and other advanced tools (planned)"] },
    ],
    // These remain product roadmap items, not billing promises.
    planned: ["Expanded creator-store and fan membership tools", "Advanced media kits and brand opportunities", "Physical card bundles, subject to supplier and fulfillment approval"],
  };
}
