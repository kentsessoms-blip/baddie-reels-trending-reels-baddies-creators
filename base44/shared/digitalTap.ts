import { getPlanFromSubscription } from './stripeConfig.ts';

const PAID_PLANS = ['premium', 'basic', 'pro', 'vip'];

export async function verifyDigitalTapAccess(stripe: any, subscriptionId: string) {
  if (!subscriptionId) return { eligible: false, reason: 'Upgrade to a paid plan to unlock Digital Tap.' };
  const subscription = await stripe.subscriptions.retrieve(subscriptionId, { expand: ['latest_invoice'] });
  const plan = getPlanFromSubscription(subscription).plan;
  const invoice = subscription.latest_invoice;
  if (subscription.status !== 'active' || !PAID_PLANS.includes(plan) || !invoice?.paid) {
    return { eligible: false, reason: 'An active paid Basic, Pro, or VIP membership is required.' };
  }
  return { eligible: true, plan };
}

export function digitalCardCode(userId: string) {
  let hash = 2166136261;
  for (let i = 0; i < userId.length; i++) {
    hash ^= userId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `BD${(hash >>> 0).toString(36).toUpperCase().padStart(7, '0').slice(0, 7)}`;
}