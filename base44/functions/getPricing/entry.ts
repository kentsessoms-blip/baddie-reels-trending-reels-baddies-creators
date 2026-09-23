import { SUBSCRIPTION_PLANS, PLAN_LABELS } from '../../shared/stripeConfig.ts';
import { MIN_MONTHLY_PRICE_CENTS, MIN_PREPAID_MONTHS } from '../../shared/cardBenefit.ts';

// Public pricing endpoint. Returns ONLY confirmed subscription plan prices
// from the authoritative server-side stripeConfig — the frontend never
// hardcodes prices. The physical card price is surfaced separately by the
// existing getCardCatalog endpoint (admin-configured via
// BADDIE_TAP_CARD_PRICE_CENTS); this function does not read that secret.
export default async function(req: Request): Promise<Response> {
  try {
    const plans = Object.values(SUBSCRIPTION_PLANS).map((p) => ({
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
    const qualifyingSkus = plans
      .filter((p) => p.interval === "month" && p.amount_cents >= MIN_MONTHLY_PRICE_CENTS)
      .map((p) => {
        const yearly = plans.find((x) => x.plan === p.plan && x.interval === "year");
        return yearly ? { monthly_sku: p.sku, yearly_sku: yearly.sku, plan: p.plan, monthly_cents: p.amount_cents, prepaid_months: 12 } : null;
      })
      .filter(Boolean);

    return Response.json({
      free: { amount_cents: 0, label: "Free" },
      plans,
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