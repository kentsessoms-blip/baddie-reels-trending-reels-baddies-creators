import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import Stripe from 'npm:stripe@17.7.0';
import { secrets } from 'base44:runtime';
import { getSubscriptionPlan } from '../../shared/stripeConfig.ts';
import { getOrCreateCustomer, verifiedPrice } from '../../shared/stripeCheckout.ts';
import { loadPremiumPromo } from '../../shared/premiumPromo.ts';

// BaddieLink Premium subscription checkout — the "Get Premium" / "Upgrade to
// Premium" button in the dashboard billing panel.
//
// Only Premium ($10/month) is sold to new customers; legacy plan SKUs
// (basic/pro/vip) are refused here because existing subscribers manage those in
// the Stripe billing portal. Physical card checkout lives in createCardCheckout.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const key = secrets.get('STRIPE_SECRET_KEY');
    if (!key || !key.startsWith('sk_test_')) return Response.json({ error: 'Stripe Test Mode is not configured' }, { status: 503 });
    const stripe = new Stripe(key, { apiVersion: '2024-11-20.acacia' });
    const body = await req.json();
    const promo = await loadPremiumPromo(base44);
    if (promo.active) return Response.json({ error: 'Premium is free for all members through Nov 18, 2026. No checkout is needed.', code: 'premium_promo_active' }, { status: 409 });
    const origin = typeof body?.origin === 'string' && /^https?:\/\//.test(body.origin) ? body.origin : new URL(req.url).origin;

    if (body.mode !== 'subscription') return Response.json({ error: 'Invalid checkout mode' }, { status: 400 });
    const plan = getSubscriptionPlan(body.sku);
    if (!plan) return Response.json({ error: 'Invalid subscription SKU' }, { status: 400 });
    if (plan.plan !== 'premium') return Response.json({ error: 'This plan is no longer available for new purchases. Manage your existing subscription in the billing portal.' }, { status: 400 });

    const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
    const profile = profiles[0] || null;
    const customer = await getOrCreateCustomer(stripe, profile, user);
    if (profile && profile.stripe_customer_id !== customer.id) await base44.asServiceRole.entities.BaddieProfile.update(profile.id, { stripe_customer_id: customer.id });

    const priceId = await verifiedPrice(stripe, plan.sku, plan.amount, plan.interval);
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription', customer: customer.id, payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      subscription_data: { metadata: { user_id: user.id, sku: plan.sku, plan: plan.plan, interval: plan.interval } },
      metadata: { type: 'subscription', user_id: user.id, sku: plan.sku },
      success_url: `${origin}/dashboard?billing=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/dashboard?billing=cancel`,
    }, { idempotencyKey: `subscription-${user.id}-${plan.sku}-${Math.floor(Date.now() / 60000)}` });
    return Response.json({ url: session.url, plan: plan.plan, amount_cents: plan.amount, interval: plan.interval });
  } catch (error) {
    console.error('Subscription checkout error', { message: error.message });
    return Response.json({ error: 'Unable to start checkout' }, { status: 500 });
  }
}