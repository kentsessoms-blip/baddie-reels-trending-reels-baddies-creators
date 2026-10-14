import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.7.0';
import { secrets } from 'base44:runtime';
import { entitlementFor } from '../../shared/premiumTrial.ts';
import { getOrCreateCustomer } from '../../shared/stripeCheckout.ts';
import { getTapProduct, validTapShipping, tapShippingLine } from '../../shared/tapProducts.ts';

// Ordering a physical tap product.
//
// The server decides the price, not the client: a Premium member's FIRST tap card
// and FIRST tap sticker are free (no payment, no shipping charge at launch), and
// everything after that — plus every custom card — goes through Stripe checkout in
// TEST mode. The test-mode guard is deliberate: if live keys are ever present this
// function refuses rather than charging a real card.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const product = getTapProduct(body?.product);
    if (!product) return Response.json({ error: 'Unknown product' }, { status: 400 });
    if (!validTapShipping(body?.shipping)) {
      return Response.json({ error: 'A complete US shipping address is required — name, street, city, ZIP and phone.' }, { status: 400 });
    }

    const sr = base44.asServiceRole;
    const shipping = body.shipping;
    const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
    const profile = profiles[0] || null;
    const entitlement = await entitlementFor(base44, { userId: user.id, profile });

    // One free tap card and one free tap sticker, per member, for Premium.
    let freeEligible = product.freeWithPremium && !!entitlement.premium;
    if (freeEligible) {
      const used = await sr.entities.CardOrder.filter(
        { user_id: user.id, product: product.id, included_benefit: true },
        { limit: 1 },
      );
      if ((used.items || []).length) freeEligible = false;
    }

    const now = new Date().toISOString();
    const baseOrder = {
      product: product.id,
      customer_name: String(shipping.name).trim(),
      handle: profile?.username || String(user.email || '').split('@')[0] || 'pending',
      email: user.email,
      user_id: user.id,
      profile_id: profile?.id || '',
      card_design: product.designKey,
      tier: 'classic-nfc',
      card_type: 'nfc',
      status: 'new_order',
      currency: 'usd',
      shipping_name: String(shipping.name).trim(),
      shipping_phone: String(shipping.phone).trim(),
      shipping_address_line1: String(shipping.addressLine1).trim(),
      shipping_address_line2: String(shipping.addressLine2 || '').trim(),
      shipping_city: String(shipping.city).trim(),
      shipping_postcode: String(shipping.postcode).trim(),
      shipping_country_code: 'US',
      shipping_address: tapShippingLine(shipping),
      fulfillment_environment: 'sandbox',
    };

    if (freeEligible) {
      const orderNumber = `FREE-${Date.now().toString(36).toUpperCase()}`;
      const order = await sr.entities.CardOrder.create({
        ...baseOrder,
        order_number: orderNumber,
        amount: 0,
        payment_status: 'paid',
        included_benefit: true,
        order_flow_status: 'submitted',
        fulfillment_state: 'fulfillment_pending',
        eligibility_evidence: JSON.stringify({
          perk: 'premium_first_tap_product',
          product: product.id,
          entitlement_source: entitlement.source || 'paid',
          plan_label: entitlement.plan_label || '',
          checked_at: now,
        }),
        notes: `Premium free ${product.label} — no payment taken, no shipping charge.`,
        fulfillment_audit: [{ timestamp: now, state: 'fulfillment_pending', detail: 'Premium free tap product claimed' }],
      });
      return Response.json({ free: true, order_id: order.id, order_number: orderNumber, product: product.id });
    }

    const key = secrets.get('STRIPE_SECRET_KEY');
    if (!key || !key.startsWith('sk_test_')) {
      return Response.json({ error: 'Payments are not open yet — check back soon.' }, { status: 503 });
    }
    const stripe = new Stripe(key, { apiVersion: '2024-11-20.acacia' });
    const origin = typeof body?.origin === 'string' && /^https?:\/\//.test(body.origin) ? body.origin : new URL(req.url).origin;
    const customer = await getOrCreateCustomer(stripe, profile, user);
    if (profile && profile.stripe_customer_id !== customer.id) {
      await sr.entities.BaddieProfile.update(profile.id, { stripe_customer_id: customer.id });
    }

    const orderNumber = `TAP-${Date.now().toString(36).toUpperCase()}`;
    const order = await sr.entities.CardOrder.create({
      ...baseOrder,
      order_number: orderNumber,
      amount: product.priceCents / 100,
      payment_status: 'pending',
      fulfillment_state: 'blocked',
      stripe_customer_id: customer.id,
      notes: 'Awaiting payment confirmation before fulfillment.',
    });

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer: customer.id,
      payment_method_types: ['card'],
      line_items: [{
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: product.priceCents,
          product_data: { name: product.label, description: 'Includes standard shipping. Ships in 1-2 weeks.' },
        },
      }],
      metadata: { type: 'tap_product_order', order_id: order.id, product: product.id },
      success_url: `${origin}/order/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/dashboard?tab=get-tap&payment=cancel`,
    }, { idempotencyKey: `tap-${order.id}` });

    await sr.entities.CardOrder.update(order.id, { stripe_session_id: session.id });
    return Response.json({ url: session.url, order_id: order.id, order_number: orderNumber, product: product.id });
  } catch (error) {
    console.error('Tap product order failed', { message: error.message });
    return Response.json({ error: 'Unable to start that order right now' }, { status: 500 });
  }
}