import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import Stripe from 'npm:stripe@17.7.0';
import { secrets } from 'base44:runtime';
import { BADDIE_TAP_CARD_SKU, designVersion } from '../../shared/stripeConfig.ts';
import { getOrCreateCustomer, verifiedPrice } from '../../shared/stripeCheckout.ts';
import { genCardCode } from '../../shared/fulfillmentProvider.ts';
import { cardTapUrl } from '../../shared/profileUrls.ts';

// Physical BaddieTap card checkout. Split out of createCheckoutSession so the
// Premium subscription path (BaddieLink's launch revenue) never depends on card
// pricing being configured — this function is the one that stays closed until
// BADDIE_TAP_CARD_PRICE_CENTS holds a verified landed cost.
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

    if (!body.design_id || !validShipping(body.shipping)) return Response.json({ error: 'Approved design and valid US shipping address required' }, { status: 400 });
    const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
    const profile = profiles[0] || null;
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

    const customer = await getOrCreateCustomer(stripe, profile, user);
    if (profile && profile.stripe_customer_id !== customer.id) await base44.asServiceRole.entities.BaddieProfile.update(profile.id, { stripe_customer_id: customer.id });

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
    console.error('Card checkout error', { message: error.message });
    return Response.json({ error: 'Unable to start checkout' }, { status: 500 });
  }
}