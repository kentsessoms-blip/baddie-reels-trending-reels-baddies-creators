import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.7.0';
import { secrets } from 'base44:runtime';

// Payment confirmation for a tap product order.
//
// The browser redirect back from Stripe is NEVER treated as proof of payment —
// this function asks Stripe directly, server-side and in test mode, and only then
// marks the order paid. It deliberately does not touch the platform payment
// webhook: it is the member's own return path, scoped to their own order, and it
// is idempotent.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const orderId = String(body?.order_id || '').trim();
    if (!orderId) return Response.json({ error: 'order_id required' }, { status: 400 });

    const order = await base44.asServiceRole.entities.CardOrder.get(orderId).catch(() => null);
    if (!order) return Response.json({ error: 'Order not found' }, { status: 404 });
    if (order.user_id !== user.id && user.role !== 'admin') {
      return Response.json({ error: 'Not your order' }, { status: 403 });
    }
    if (!order.product || order.product === 'legacy_card') {
      return Response.json({ error: 'Not a tap product order' }, { status: 400 });
    }
    if (order.payment_status === 'paid') {
      return Response.json({ paid: true, idempotent: true, order_number: order.order_number, card_code: order.card_code || '' });
    }
    if (!order.stripe_session_id) return Response.json({ paid: false, order_number: order.order_number });

    const key = secrets.get('STRIPE_SECRET_KEY');
    if (!key || !key.startsWith('sk_test_')) {
      return Response.json({ error: 'Payments are not open yet — check back soon.' }, { status: 503 });
    }
    const stripe = new Stripe(key, { apiVersion: '2024-11-20.acacia' });
    const session = await stripe.checkout.sessions.retrieve(order.stripe_session_id);

    if (session.payment_status === 'paid') {
      const now = new Date().toISOString();
      await base44.asServiceRole.entities.CardOrder.update(order.id, {
        payment_status: 'paid',
        stripe_payment_intent_id: typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id || '',
        payment_evidence: JSON.stringify({
          source: 'stripe_checkout_session_verified_server_side',
          session_id: session.id,
          session_status: session.status,
          payment_status: session.payment_status,
          amount_total: session.amount_total,
          currency: session.currency,
          verified_at: now,
        }),
        fulfillment_state: 'fulfillment_pending',
        fulfillment_audit: [...(order.fulfillment_audit || []), {
          timestamp: now,
          state: 'paid',
          detail: 'Stripe test-mode payment verified server-side on member return',
        }],
      });
      return Response.json({ paid: true, order_number: order.order_number, card_code: order.card_code || '' });
    }

    if (session.status === 'expired') {
      await base44.asServiceRole.entities.CardOrder.update(order.id, { payment_status: 'expired' });
      return Response.json({ paid: false, expired: true, order_number: order.order_number });
    }

    return Response.json({ paid: false, order_number: order.order_number });
  } catch (error) {
    console.error('Tap order confirmation failed', { message: error.message });
    return Response.json({ error: 'Unable to confirm that payment right now' }, { status: 500 });
  }
}