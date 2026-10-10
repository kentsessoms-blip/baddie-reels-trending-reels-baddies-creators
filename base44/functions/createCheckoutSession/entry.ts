import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import Stripe from 'npm:stripe@17.7.0';
import { secrets } from 'base44:runtime';
import { getSubscriptionPlan, BADDIE_TAP_CARD_SKU, designVersion } from '../../shared/stripeConfig.ts';
import { genCardCode } from '../../shared/fulfillmentProvider.ts';
import { cardTapUrl } from '../../shared/profileUrls.ts';

async function getOrCreateCustomer(stripe, profile, user) {
  if (profile?.stripe_customer_id) {
    try {
      const customer = await stripe.customers.retrieve(profile.stripe_customer_id);
      if (!customer.deleted) return customer;
    } catch (error) {
      console.warn('Stored Stripe customer unavailable', { userId: user.id });
    }
  }
  const existing = await stripe.customers.list({ email: user.email, limit: 1 });
  return existing.data[0] || await stripe.customers.create({ email: user.email, name: user.full_name || undefined, metadata: { base44_user_id: user.id } });
}

async function verifiedPrice(stripe, lookupKey, amount, interval = null) {
  const prices = await stripe.prices.list({ lookup_keys: [lookupKey], active: true, limit: 1 });
  const price = prices.data[0];
  if (!price || price.unit_amount !== amount || price.currency !== 'usd' || (interval && price.recurring?.interval !== interval)) throw new Error(`Stripe Test Mode price is not configured for ${lookupKey}`);
  return price.id;
}

function validShipping(s) {
  return !!(s && typeof s.name === 'string' && s.name.trim() && typeof s.addressLine1 === 'string' && s.addressLine1.trim() && typeof s.city === 'string' && s.city.trim() && typeof s.postcode === 'string' && s.postcode.trim() && s.countryCode === 'US');
}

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
    const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
    const profile = profiles[0] || null;
    const customer = await getOrCreateCustomer(stripe, profile, user);
    if (profile && profile.stripe_customer_id !== customer.id) await base44.asServiceRole.entities.BaddieProfile.update(profile.id, { stripe_customer_id: customer.id });

    if (body.mode === 'subscription') {
      const plan = getSubscriptionPlan(body.sku);
      if (!plan) return Response.json({ error: 'Invalid subscription SKU' }, { status: 400 });
      // Only Premium ($10/mo) is available for new sales. Legacy plan SKUs
      // (basic/pro/vip) are rejected — existing subscribers manage them in the
      // Stripe portal, never via a new checkout session.
      if (plan.plan !== 'premium') return Response.json({ error: 'This plan is no longer available for new purchases. Manage your existing subscription in the billing portal.' }, { status: 400 });
      const priceId = await verifiedPrice(stripe, plan.sku, plan.amount, plan.interval);
      const session = await stripe.checkout.sessions.create({
        mode: 'subscription', customer: customer.id, payment_method_types: ['card'],
        line_items: [{ price: priceId, quantity: 1 }],
        subscription_data: { metadata: { user_id: user.id, sku: plan.sku, plan: plan.plan, interval: plan.interval } },
        metadata: { type: 'subscription', user_id: user.id, sku: plan.sku },
        success_url: `${origin}/dashboard?billing=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/dashboard?billing=cancel`,
      }, { idempotencyKey: `subscription-${user.id}-${plan.sku}-${Math.floor(Date.now() / 60000)}` });
      return Response.json({ url: session.url });
    }

    if (body.mode !== 'card') return Response.json({ error: 'Invalid checkout mode' }, { status: 400 });
    if (!body.design_id || !validShipping(body.shipping)) return Response.json({ error: 'Approved design and valid US shipping address required' }, { status: 400 });
    const design = await base44.entities.CardDesign.get(body.design_id);
    if (!design || design.owner_id !== user.id) return Response.json({ error: 'Design not found' }, { status: 404 });
    let designData;
    try { designData = JSON.parse(design.design_data || '{}'); } catch (error) { return Response.json({ error: 'Invalid design data' }, { status: 400 }); }
    const exactVersion = designVersion(designData);
    if (design.approval_status !== 'approved' || !design.approved_version || design.approved_version !== exactVersion) return Response.json({ error: 'Review and approve this exact design version before checkout' }, { status: 409 });
    const priceCents = Number(secrets.get('BADDIE_TAP_CARD_PRICE_CENTS') || 0);
    if (!priceCents || priceCents < 100) return Response.json({ error: 'Card pricing is not yet configured. Please check back soon.' }, { status: 503 });
    const cardPriceId = await verifiedPrice(stripe, BADDIE_TAP_CARD_SKU, priceCents);
    const amount = priceCents;

    let cardCode = '';
    for (let i = 0; i < 8; i++) {
      const candidate = genCardCode('BAD', 7);
      const matches = await base44.asServiceRole.entities.NfcCard.filter({ card_code: candidate });
      if (!matches.length) { cardCode = candidate; break; }
    }
    if (!cardCode) return Response.json({ error: 'Unable to allocate card code' }, { status: 503 });
    const orderNumber = `BC-${Date.now().toString(36).toUpperCase()}-${cardCode.slice(-3)}`;
    const redirectUrl = cardTapUrl(cardCode);
    const shipping = body.shipping;
    await base44.asServiceRole.entities.NfcCard.create({ card_code: cardCode, owner_id: user.id, assigned_profile_id: design.profile_id || '', assigned_username: design.card_username || '', status: 'pending', design: design.template, source_order_id: orderNumber, organization_id: 'baddietap' });
    const order = await base44.asServiceRole.entities.CardOrder.create({
      order_number: orderNumber, customer_name: design.card_name || user.full_name || user.email, handle: design.card_username || '', email: user.email,
      user_id: user.id, profile_id: design.profile_id || '', card_design: design.template, tier: design.tier, card_type: design.card_type,
      design_id: design.id, photo_url: design.photo_url || undefined, status: 'new_order', nfc_url: redirectUrl, card_code: cardCode,
      amount: amount / 100, currency: 'usd', payment_status: 'pending', shipping_name: shipping.name.trim(), shipping_phone: String(shipping.phone || '').trim(),
      shipping_address_line1: shipping.addressLine1.trim(), shipping_address_line2: String(shipping.addressLine2 || '').trim(), shipping_city: shipping.city.trim(),
      shipping_postcode: shipping.postcode.trim(), shipping_country_code: 'US', shipping_address: `${shipping.addressLine1.trim()}${shipping.addressLine2 ? ', ' + shipping.addressLine2.trim() : ''}, ${shipping.city.trim()}, ${shipping.postcode.trim()} US`,
      fulfillment_state: 'blocked', fulfillment_environment: 'sandbox', approval_status: design.approval_status, approved_version: design.approved_version,
      approved_at: design.approved_at, production_assets_front: design.production_assets_front, production_assets_back: design.production_assets_back,
      printags_model_id: design.supplier_model_id || '', fulfillment_attempts: 0,
    });
    const session = await stripe.checkout.sessions.create({
      mode: 'payment', customer: customer.id, payment_method_types: ['card'],
      adaptive_pricing: { enabled: true },
      line_items: [{ price: cardPriceId, quantity: 1 }],
      metadata: { type: 'card_order', order_id: order.id, design_id: design.id, approved_version: design.approved_version },
      success_url: `${origin}/order/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/order?payment=cancel&template=${encodeURIComponent(design.template)}&tier=${encodeURIComponent(design.tier)}`,
    }, { idempotencyKey: `card-${order.id}` });
    await base44.asServiceRole.entities.CardOrder.update(order.id, { stripe_session_id: session.id });
    return Response.json({ url: session.url });
  } catch (error) {
    console.error('Checkout error', { message: error.message });
    return Response.json({ error: 'Unable to start checkout' }, { status: 500 });
  }
}