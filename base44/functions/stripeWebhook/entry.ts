import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import Stripe from 'npm:stripe@14.25.0';
import { secrets } from 'base44:runtime';
import { submitOrder } from '../../shared/fulfillmentProvider.ts';
import { getPlanFromSubscription } from '../../shared/stripeConfig.ts';
import { activatePaidPlan, endPaidPlan, findProfileByCustomerId } from '../../shared/premiumBilling.ts';
import { grantVoiceMinutes, resolveProfileForVoicePack, getVoicePack } from '../../shared/voicePacks.ts';

async function updateSubscriptionProfile(base44, stripe, subscription) {
  let profile = await findProfileByCustomerId(base44, subscription.customer);
  if (!profile && subscription.metadata?.user_id) {
    const profiles = await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: subscription.metadata.user_id });
    profile = profiles[0] || null;
  }
  if (!profile) return;
  // Never let a Stripe event overwrite an admin-granted (comped) membership.
  if (profile.membership_comped) return;
  const info = getPlanFromSubscription(subscription);
  const active = ['active', 'trialing'].includes(subscription.status);
  if (active) {
    // Shared writer: sets the plan, sets is_pro for every paid plan that carries
    // Premium features (including the $10 'premium' plan), and records when the
    // paid term started.
    await activatePaidPlan(base44, {
      profile, plan: info.plan, interval: info.interval, status: subscription.status,
      customerId: subscription.customer, subscriptionId: subscription.id,
    });
    return;
  }
  await base44.asServiceRole.entities.BaddieProfile.update(profile.id, {
    stripe_customer_id: String(subscription.customer), stripe_subscription_id: subscription.id,
    subscription_plan: 'free', subscription_interval: info.interval === 'year' ? 'yearly' : 'monthly',
    subscription_status: subscription.status === 'canceled' ? 'canceled' : subscription.status,
    is_pro: false,
  });
}

function injectCardUrl(json, url) {
  try {
    const value = JSON.parse(json || '{}');
    value.qr_url = url;
    value.nfc_url = url;
    return JSON.stringify(value);
  } catch (error) { return json || ''; }
}

async function submitIfReady(base44, order) {
  if (order.payment_status !== 'paid' || order.fulfillment_order_id || order.fulfillment_state === 'submitted') return;
  const design = await base44.asServiceRole.entities.CardDesign.get(order.design_id);
  const shippingValid = !!(order.shipping_name && order.shipping_address_line1 && order.shipping_city && order.shipping_postcode && order.shipping_country_code === 'US');
  const approvalValid = !!(design && design.approval_status === 'approved' && design.approved_version === order.approved_version);
  const mappingValid = !!(order.card_code && order.nfc_url === `https://baddie.cards/t/${order.card_code}`);
  if (!shippingValid || !approvalValid || !mappingValid) {
    await base44.asServiceRole.entities.CardOrder.update(order.id, { fulfillment_state: 'manual_review', fulfillment_status: 'blocked_by_validation' });
    return;
  }
  const attempts = Number(order.fulfillment_attempts || 0) + 1;
  await base44.asServiceRole.entities.CardOrder.update(order.id, { fulfillment_attempts: attempts, fulfillment_state: 'fulfillment_pending', fulfillment_environment: 'sandbox' });
  try {
    const result = await submitOrder({
      order_number: order.order_number, customer_name: order.customer_name, email: order.email,
      shipping_name: order.shipping_name, shipping_phone: order.shipping_phone,
      shipping_address_line1: order.shipping_address_line1, shipping_address_line2: order.shipping_address_line2,
      shipping_city: order.shipping_city, shipping_postcode: order.shipping_postcode, shipping_country_code: order.shipping_country_code,
      card_type: order.card_type, tier: order.tier, template: order.card_design, design_data: design.design_data,
      production_assets_front: order.production_assets_front,
      production_assets_back: injectCardUrl(order.production_assets_back, order.nfc_url),
      approved_version: order.approved_version, nfc_url: order.nfc_url, card_code: order.card_code, quantity: 1, environment: 'sandbox',
    });
    await base44.asServiceRole.entities.CardOrder.update(order.id, { fulfillment_order_id: result.provider_order_id, fulfillment_status: result.status, fulfillment_state: 'submitted', status: 'received', production_assets_back: injectCardUrl(order.production_assets_back, order.nfc_url) });
  } catch (error) {
    console.error('Sandbox fulfillment submission failed', { orderId: order.id, attempt: attempts, message: error.message });
    await base44.asServiceRole.entities.CardOrder.update(order.id, { fulfillment_state: 'fulfillment_failed', fulfillment_status: 'submission_failed', fulfillment_errors: JSON.stringify([{ at: new Date().toISOString(), message: error.message }]) });
    throw error;
  }
}

async function processEvent(base44, stripe, event) {
  const object = event.data.object;
  if (event.type === 'checkout.session.completed') {
    if (object.metadata?.type === 'card_order') {
      const order = await base44.asServiceRole.entities.CardOrder.get(object.metadata.order_id);
      if (!order || order.stripe_session_id !== object.id) return;
      const expected = Math.round(Number(order.amount) * 100);
      const paid = object.payment_status === 'paid' && object.amount_total === expected && object.currency === 'usd';
      await base44.asServiceRole.entities.CardOrder.update(order.id, {
        payment_status: paid ? 'paid' : 'failed', currency: object.currency || 'usd', stripe_customer_id: String(object.customer || ''),
        stripe_payment_intent_id: String(object.payment_intent || ''), fulfillment_state: paid ? 'paid' : 'blocked',
        payment_failure_reason: paid ? '' : 'Payment verification mismatch',
      });
      if (paid) await submitIfReady(base44, { ...order, payment_status: 'paid', stripe_customer_id: String(object.customer || ''), stripe_payment_intent_id: String(object.payment_intent || ''), fulfillment_state: 'paid' });
    } else if (object.metadata?.type === 'voice_pack') {
      const pack = getVoicePack(object.metadata?.sku || '');
      if (!pack) return;
      const profile = await resolveProfileForVoicePack(base44, {
        userId: object.metadata?.user_id || '',
        customerId: String(object.customer || ''),
      });
      if (profile) await grantVoiceMinutes(base44, { profile, sku: pack.sku });
    } else if (object.metadata?.type === 'subscription' && object.subscription) {
      const subscription = await stripe.subscriptions.retrieve(String(object.subscription));
      await updateSubscriptionProfile(base44, stripe, subscription);
    }
    return;
  }
  if (event.type === 'checkout.session.expired') {
    if (object.metadata?.order_id) {
      const orders = await base44.asServiceRole.entities.CardOrder.filter({ stripe_session_id: object.id });
      if (orders[0] && orders[0].payment_status === 'pending') await base44.asServiceRole.entities.CardOrder.update(orders[0].id, { payment_status: 'expired', status: 'cancelled', fulfillment_state: 'cancelled' });
    }
    return;
  }
  if (event.type === 'customer.subscription.updated') return updateSubscriptionProfile(base44, stripe, object);
  if (event.type === 'customer.subscription.deleted') {
    // Subscription truly ended at the period end: back to Free. Links stay saved.
    const profile = await findProfileByCustomerId(base44, object.customer);
    if (profile) await endPaidPlan(base44, { profile, status: 'canceled', subscriptionId: object.id });
    return;
  }
  if (event.type === 'invoice.paid' || event.type === 'invoice.payment_failed') {
    const profile = await findProfileByCustomerId(base44, object.customer);
    if (profile) await base44.asServiceRole.entities.BaddieProfile.update(profile.id, { subscription_status: event.type === 'invoice.paid' ? 'active' : 'past_due' });
    return;
  }
  if (event.type === 'charge.refunded') {
    const orders = await base44.asServiceRole.entities.CardOrder.filter({ stripe_payment_intent_id: String(object.payment_intent || '') });
    if (orders[0]) await base44.asServiceRole.entities.CardOrder.update(orders[0].id, { payment_status: 'refunded', status: 'refunded', fulfillment_state: orders[0].fulfillment_order_id ? orders[0].fulfillment_state : 'cancelled' });
    return;
  }
  if (event.type === 'payment_intent.payment_failed') {
    const orders = await base44.asServiceRole.entities.CardOrder.filter({ stripe_payment_intent_id: object.id });
    if (orders[0] && orders[0].payment_status !== 'paid') await base44.asServiceRole.entities.CardOrder.update(orders[0].id, { payment_status: 'failed', payment_failure_reason: object.last_payment_error?.message || 'Payment failed', fulfillment_state: 'blocked' });
  }
}

export default async function(req: Request): Promise<Response> {
  const base44 = createClientFromRequest(req);
  let marker = null;
  try {
    const signature = req.headers.get('stripe-signature');
    const rawBody = await req.text();
    const key = secrets.get('STRIPE_SECRET_KEY');
    const webhookSecret = secrets.get('STRIPE_WEBHOOK_SECRET');
    if (!key || !key.startsWith('sk_test_') || !webhookSecret || !signature) return Response.json({ error: 'Stripe Test Mode webhook not configured' }, { status: 503 });
    const stripe = new Stripe(key);
    const event = await stripe.webhooks.constructEventAsync(rawBody, signature, webhookSecret);
    const existing = await base44.asServiceRole.entities.WebhookEvent.filter({ event_id: event.id });
    if (existing.some((item) => item.status === 'processed' || item.status === 'processing')) return Response.json({ received: true, duplicate: true });
    marker = existing[0] || await base44.asServiceRole.entities.WebhookEvent.create({ event_id: event.id, event_type: event.type, status: 'processing' });
    await processEvent(base44, stripe, event);
    await base44.asServiceRole.entities.WebhookEvent.update(marker.id, { status: 'processed', processed_at: new Date().toISOString(), detail: '' });
    return Response.json({ received: true });
  } catch (error) {
    console.error('Stripe webhook failed', { message: error.message });
    if (marker?.id) await base44.asServiceRole.entities.WebhookEvent.update(marker.id, { status: 'failed', processed_at: new Date().toISOString(), detail: String(error.message || 'Processing failed').slice(0, 500) });
    return Response.json({ error: 'Webhook processing failed' }, { status: 400 });
  }
}