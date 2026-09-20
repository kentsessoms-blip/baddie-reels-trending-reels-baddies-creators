import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import Stripe from 'npm:stripe@14.25.0';
import { secrets } from 'base44:runtime';

const CARD_PRICE = 3500;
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
    const isPro = mode === 'pro';

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: isPro ? 'subscription' : 'payment',
      line_items: isPro
        ? [{ price_data: { currency: 'usd', product_data: { name: 'Baddie Pro — monthly' }, unit_amount: PRO_PRICE, recurring: { interval: 'month' } }, quantity: 1 }]
        : [{ price_data: { currency: 'usd', product_data: { name: 'Baddie.Card — physical NFC card' }, unit_amount: CARD_PRICE }, quantity: 1 }],
      customer_email: email || user.email,
      success_url: isPro
        ? `${origin}/dashboard?pro=success`
        : `${origin}/order/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: isPro ? `${origin}/dashboard?pro=cancel` : `${origin}/order?cancel=1`,
      metadata: { ...(metadata || {}), user_id: user.id },
    });

    return Response.json({ url: session.url });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}