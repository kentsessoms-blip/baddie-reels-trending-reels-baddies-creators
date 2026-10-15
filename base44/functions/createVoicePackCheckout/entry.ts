import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.7.0';
import { secrets } from 'base44:runtime';
import { getVoicePack } from '../../shared/voicePacks.ts';
import { getOrCreateCustomer } from '../../shared/stripeCheckout.ts';

// Voice minute top-up checkout — the "Add Minutes" buy buttons in the billing
// dashboard. Creates a Stripe one-time payment checkout session for the
// selected pack. Same pattern as createCheckoutSession (premium subscription)
// but mode=payment. The price always comes from the server-side pack map; a
// client-supplied price is ignored.
//
// Fulfillment: both webhooks grant the minutes after verified payment —
// stripeWebhook (checkout.session.completed) and payments-webhook
// (ORDER_APPROVED), so the provider in use does not matter.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const key = secrets.get('STRIPE_SECRET_KEY');
    if (!key || !key.startsWith('sk_test_')) return Response.json({ error: 'Stripe Test Mode is not configured' }, { status: 503 });
    const stripe = new Stripe(key, { apiVersion: '2024-11-20.acacia' });
    const body = await req.json();
    const origin = typeof body?.origin === 'string' && /^https?:\/\//.test(body.origin) ? body.origin : new URL(req.url).origin;

    const pack = getVoicePack(body?.sku);
    if (!pack) return Response.json({ error: 'Invalid voice pack' }, { status: 400 });

    const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
    const profile = profiles[0] || null;
    const customer = await getOrCreateCustomer(stripe, profile, user);
    if (profile && profile.stripe_customer_id !== customer.id) {
      await base44.asServiceRole.entities.BaddieProfile.update(profile.id, { stripe_customer_id: customer.id });
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer: customer.id,
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          unit_amount: pack.price_cents,
          product_data: { name: `${pack.label} — Voice Minutes` },
        },
        quantity: 1,
      }],
      metadata: {
        type: 'voice_pack',
        user_id: user.id,
        sku: pack.sku,
        profile_id: profile?.id || '',
      },
      success_url: `${origin}/dashboard?tab=pro&billing=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/dashboard?tab=pro&billing=cancel`,
    }, { idempotencyKey: `voice-pack-${user.id}-${pack.sku}-${Math.floor(Date.now() / 60000)}` });

    return Response.json({ url: session.url, sku: pack.sku, minutes: pack.minutes, price_cents: pack.price_cents });
  } catch (error) {
    console.error('Voice pack checkout error', { message: error.message });
    return Response.json({ error: 'Unable to start checkout' }, { status: 500 });
  }
}