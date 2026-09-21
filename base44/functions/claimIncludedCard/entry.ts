import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import Stripe from 'npm:stripe@14.25.0';
import { secrets } from 'base44:runtime';
import { verifyCardBenefitEligibility } from '../../shared/cardBenefit.ts';
import { genCardCode } from '../../shared/fulfillmentProvider.ts';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
    const profile = profiles[0];
    if (!profile) return Response.json({ error: "No profile found" }, { status: 404 });

    const subscriptionId = profile.stripe_subscription_id;
    if (!subscriptionId) return Response.json({ error: "No active paid subscription" }, { status: 400 });

    const stripe = new Stripe(secrets.get("STRIPE_SECRET_KEY"));
    const eligibility = await verifyCardBenefitEligibility(stripe, subscriptionId);
    if (!eligibility.eligible) return Response.json({ error: eligibility.reason, code: eligibility.code }, { status: 403 });

    // Idempotency: one included card per qualifying subscription
    const existing = await base44.asServiceRole.entities.CardOrder.filter({
      benefit_subscription_id: subscriptionId, included_benefit: true
    });
    if (existing.length > 0) {
      return Response.json({ order: existing[0], idempotent: true });
    }

    // Generate permanent card code and URL
    const cardCode = genCardCode("BAD", 5);
    const nfcUrl = `https://baddie.cards/t/${cardCode}`;

    const order = await base44.asServiceRole.entities.CardOrder.create({
      order_number: `BENEFIT-${Date.now().toString(36).toUpperCase()}`,
      customer_name: profile.display_name || user.full_name || profile.username,
      handle: profile.username,
      email: user.email,
      user_id: user.id,
      profile_id: profile.id,
      card_design: "midnight-baddie",
      tier: "classic-nfc",
      card_type: "nfc",
      status: "new_order",
      order_flow_status: "eligible",
      nfc_url: nfcUrl,
      card_code: cardCode,
      amount: 0,
      currency: "usd",
      payment_status: "paid",
      included_benefit: true,
      prepaid_term_months: eligibility.prepaidMonths,
      eligibility_evidence: eligibility.eligibilityEvidence,
      payment_evidence: eligibility.paymentEvidence,
      benefit_subscription_id: subscriptionId,
      stripe_customer_id: profile.stripe_customer_id,
      fulfillment_state: "paid",
      fulfillment_environment: "sandbox",
      approval_status: "draft",
      fulfillment_audit: [{ timestamp: new Date().toISOString(), state: "eligible", detail: "Included card benefit claimed" }]
    });

    return Response.json({ order, claimed: true });
  } catch (error) {
    console.error("Claim failed", { message: error.message });
    return Response.json({ error: "Unable to claim included card", code: "server_error" }, { status: 500 });
  }
}