import { SUBSCRIPTION_PLANS, getPlanFromSubscription } from './stripeConfig.ts';

export const MIN_MONTHLY_PRICE_CENTS = 1000; // $10/month
export const MIN_PREPAID_MONTHS = 6;

export async function verifyCardBenefitEligibility(stripe: any, subscriptionId: string) {
  if (!subscriptionId) {
    return { eligible: false, reason: "No active paid subscription found. Upgrade to a qualifying plan to get an included card.", code: "no_subscription" };
  }

  const subscription = await stripe.subscriptions.retrieve(subscriptionId, { expand: ['latest_invoice'] });

  if (subscription.status !== "active") {
    return { eligible: false, reason: `Subscription status is ${subscription.status}. Only active subscriptions qualify.`, code: "not_active" };
  }

  const planInfo = getPlanFromSubscription(subscription);
  const plan = planInfo.plan;

  if (plan === "free") {
    return { eligible: false, reason: "Free plan does not qualify for an included card.", code: "free_plan" };
  }

  const monthlyPlan = SUBSCRIPTION_PLANS[`${plan}_monthly`];
  if (!monthlyPlan || monthlyPlan.amount < MIN_MONTHLY_PRICE_CENTS) {
    return { eligible: false, reason: `The ${plan} plan is under $10/month and does not qualify for an included card.`, code: "plan_too_cheap" };
  }

  const item = subscription.items.data[0];
  const subInterval = item?.price?.recurring?.interval;
  const intervalCount = item?.price?.recurring?.interval_count || 1;
  const prepaidMonths = subInterval === "year" ? 12 * intervalCount : intervalCount;

  if (prepaidMonths < MIN_PREPAID_MONTHS) {
    return { eligible: false, reason: "Month-to-month plans do not qualify. Prepay at least 6 months to get an included card.", code: "not_prepaid" };
  }

  const latestInvoice = subscription.latest_invoice;
  if (!latestInvoice || !latestInvoice.paid) {
    return { eligible: false, reason: "Latest invoice is not paid. Payment must be verified to qualify.", code: "payment_not_verified" };
  }

  const eligibilityEvidence = JSON.stringify({
    subscription_id: subscriptionId,
    plan, interval: planInfo.interval,
    monthly_price_cents: monthlyPlan.amount,
    prepaid_months: prepaidMonths,
    subscription_status: subscription.status,
    invoice_paid: latestInvoice.paid,
    invoice_status: latestInvoice.status,
    checked_at: new Date().toISOString()
  });

  const paymentEvidence = JSON.stringify({
    subscription_id: subscriptionId,
    invoice_id: latestInvoice.id,
    invoice_paid: latestInvoice.paid,
    invoice_total: latestInvoice.amount_paid,
    currency: latestInvoice.currency,
    payment_intent_id: typeof latestInvoice.payment_intent === "string" ? latestInvoice.payment_intent : latestInvoice.payment_intent?.id,
    checked_at: new Date().toISOString()
  });

  return { eligible: true, plan, interval: planInfo.interval, prepaidMonths, eligibilityEvidence, paymentEvidence };
}