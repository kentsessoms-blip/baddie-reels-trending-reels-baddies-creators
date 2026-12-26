import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { SUBSCRIPTION_PLANS, PLAN_LABELS } from '../../shared/stripeConfig.ts';
import { MIN_MONTHLY_PRICE_CENTS, MIN_PREPAID_MONTHS } from '../../shared/cardBenefit.ts';
import { membershipCatalog } from '../../shared/membershipCatalog.ts';
import { membershipsEnabled } from '../../shared/base44Payments.ts';
import { loadPremiumPromo } from '../../shared/premiumPromo.ts';

// Public pricing endpoint. Returns ONLY confirmed subscription plan prices
// from the authoritative server-side stripeConfig — the frontend never
// hardcodes prices. The physical card price is surfaced separately by the
// existing getCardCatalog endpoint (admin-configured via
// BADDIE_TAP_CARD_PRICE_CENTS); this function does not read that secret.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const promo = await loadPremiumPromo(base44);
    // Public pricing only exposes the single new-sale plan (Premium $10/mo).
    // Legacy plans (basic/pro/vip) are grandfathered — existing subscribers
    // manage them in the Stripe portal, not via new checkout sessions.
    const newSalePlans = Object.values(SUBSCRIPTION_PLANS).filter((p) => p.plan === "premium");
    const plans = newSalePlans.map((p) => ({
      sku: p.sku,
      plan: p.plan,
      interval: p.interval,
      amount_cents: p.amount,
      name: p.name,
      label: PLAN_LABELS[p.plan] || p.plan,
    }));

    // A plan qualifies for the included physical card only if its monthly
    // price is >= $10 AND a prepaid term of >= 6 months exists (yearly).
    // Computed from the authoritative config, never invented.
    // included_card qualification is computed from ALL plans (including legacy)
    // so grandfathered yearly subscribers keep their card benefit. This stays
    // server-side — the public `plans` array above only exposes new-sale SKUs.
    const allPlans = Object.values(SUBSCRIPTION_PLANS);
    const qualifyingSkus = allPlans
      .filter((p) => p.interval === "month" && p.amount >= MIN_MONTHLY_PRICE_CENTS)
      .map((p) => {
        const yearly = allPlans.find((x) => x.plan === p.plan && x.interval === "year");
        return yearly ? { monthly_sku: p.sku, yearly_sku: yearly.sku, plan: p.plan, monthly_cents: p.amount, prepaid_months: 12 } : null;
      })
      .filter(Boolean);

    return Response.json({
      free: { amount_cents: 0, label: "Free" },
      membership: membershipCatalog(!promo.active && membershipsEnabled()),
      promo: {
        active: promo.active,
        starts_at: promo.starts_at,
        ends_at: promo.ends_at,
        message: promo.active ? "Premium is temporarily free for all members. No card is needed and there is no automatic paid conversion." : "",
      },
      plans: promo.active ? [] : plans,
      card: {
        name: "Baddie Tap Card",
        tier: "baddie-tap",
        material: "PVC NFC card with printed QR + NFC chip",
        artwork_styles: 8,
        price_endpoint: "getCardCatalog",
      },
      included_card: {
        min_monthly_cents: MIN_MONTHLY_PRICE_CENTS,
        min_prepaid_months: MIN_PREPAID_MONTHS,
        qualifying_plans: qualifyingSkus,
        note: qualifyingSkus.length
          ? "Included with qualifying plans (≥$10/mo, prepaid ≥6 months, one per eligible term, verified payment)."
          : "No plan currently qualifies for an included card.",
      },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}