import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import Stripe from 'npm:stripe@14.25.0';
import { secrets } from 'base44:runtime';
import { verifyCardBenefitEligibility } from '../../shared/cardBenefit.ts';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
    const profile = profiles[0];
    if (!profile) return Response.json({ eligible: false, reason: "No profile found.", code: "no_profile" });

    const subscriptionId = profile.stripe_subscription_id;
    if (!subscriptionId) {
      return Response.json({ eligible: false, reason: "No active paid subscription. Upgrade to a qualifying plan to get an included card.", code: "no_subscription" });
    }

    const stripe = new Stripe(secrets.get("STRIPE_SECRET_KEY"));
    const result = await verifyCardBenefitEligibility(stripe, subscriptionId);
    if (!result.eligible) return Response.json(result);

    // Check idempotency — existing claim for this subscription
    const existing = await base44.asServiceRole.entities.CardOrder.filter({
      benefit_subscription_id: subscriptionId, included_benefit: true
    });

    return Response.json({
      ...result,
      hasExistingClaim: existing.length > 0,
      existingClaimId: existing.length > 0 ? existing[0].id : null,
      existingOrder: existing.length > 0 ? existing[0] : null
    });
  } catch (error) {
    console.error("Eligibility check failed", { message: error.message });
    return Response.json({ eligible: false, reason: "Unable to verify eligibility. Please try again.", code: "server_error" }, { status: 500 });
  }
}