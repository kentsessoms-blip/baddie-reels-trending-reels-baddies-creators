import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import Stripe from 'npm:stripe@14.25.0';
import { secrets } from 'base44:runtime';

// Prices in cents — keep in sync with src/lib/cardCatalog.js CARD_TIERS.
const TIER_PRICES = {
  qr: 1499,
  'classic-nfc': 1999,
  'custom-nfc': 2499,
  diamond: 2999,
  'premium-nfc': 3499,
  'metal-nfc': 4999,
};
const TIER_LABELS = {
  qr: 'Baddie QR Card',
  'classic-nfc': 'Baddie Classic NFC',
  'custom-nfc': 'Baddie Custom NFC',
  diamond: 'Baddie Diamond NFC',
  'premium-nfc': 'Baddie Premium NFC',
  'metal-nfc': 'Baddie Metal NFC',
};
const PRO_PRICE = 900;

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { mode, origin, email, metadata } = body || {};
    const key = secrets.get('STRIPE_SECRET_KEY');
    if (!key) return Response.json({ error: 'Stripe is not configured. Set STRIPE_SECRET_KEY in your app secrets.' }, { status: 500 });

    const stripe = new Stripe(key);

    if (mode === 'pro') {
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        mode: 'subscription',
        line_items: [{ price_data: { currency: 'usd', product_data: { name: 'Baddie Pro — monthly' }, unit_amount: PRO_PRICE, recurring: { interval: 'month' } }, quantity: 1 }],
        customer_email: email || user.email,
        success_url: `${origin}/dashboard?pro=success`,
        cancel_url: `${origin}/dashboard?pro=cancel`,
        metadata: { ...(metadata || {}), user_id: user.id },
      });
      return Response.json({ url: session.url });
    }

    // mode === 'card'
    const tier = body.tier || 'classic-nfc';
    const price = TIER_PRICES[tier] || 1999;
    const addPro = !!body.addPro;

    const line_items = [
      { price_data: { currency: 'usd', product_data: { name: TIER_LABELS[tier] || 'Baddie Card' }, unit_amount: price }, quantity: 1 },
    ];
    if (addPro) {
      line_items.push({ price_data: { currency: 'usd', product_data: { name: 'Baddie Pro — monthly' }, unit_amount: PRO_PRICE, recurring: { interval: 'month' } }, quantity: 1 });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: addPro ? 'subscription' : 'payment',
      line_items,
      customer_email: email || user.email,
      success_url: `${origin}/order/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/order?cancel=1`,
      metadata: { ...(metadata || {}), user_id: user.id },
    });

    return Response.json({ url: session.url });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}