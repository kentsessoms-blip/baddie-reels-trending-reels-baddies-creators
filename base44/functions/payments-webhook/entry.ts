import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { getSubscriptionPlan } from '../../shared/stripeConfig.ts';
import {
  activatePaidPlan,
  endPaidPlan,
  findProfileByCustomerId,
  findProfileByEmail,
  findProfileForUser,
  normalizeEmail,
} from '../../shared/premiumBilling.ts';
import { authorizedByProvider, providerSecretConfigured } from '../../shared/paymentsAuth.ts';
import { grantVoiceMinutes, getVoicePack } from '../../shared/voicePacks.ts';

// Payments webhook — the app's handler for payment-provider events.
//
// Handled events:
//   ORDER_APPROVED        → the buyer's plan is activated (Premium) and the paid
//                           term's start date is recorded.
//   SUBSCRIPTION_CANCELED → back to Free, links and their saved content kept.
//   SUBSCRIPTION_ENDED    → back to Free, links and their saved content kept.
// Anything else is acknowledged and ignored, so the provider never retries.
//
// Caller: the payment provider, proving itself with PAYMENTS_WEBHOOK_SECRET
// (query ?secret=, header x-webhook-secret, or body.secret). Until that secret
// is configured, only a signed-in admin may post — which is how these payloads
// are exercised without a provider.
//
// Idempotent: the provider's event id is recorded in WebhookEvent, so a
// re-delivered event can never activate or downgrade a member twice.
const HANDLED_EVENTS = ['ORDER_APPROVED', 'SUBSCRIPTION_CANCELED', 'SUBSCRIPTION_ENDED'];
const KNOWN_PLANS = ['premium', 'pro', 'vip', 'basic'];

function normalizeEventType(body: any): string {
  const raw = body?.event_type || body?.type || body?.eventType || body?.event_name || body?.event || '';
  return String(raw).trim().toUpperCase().replace(/[\s.\-]+/g, '_');
}

function extractEmail(body: any): string {
  const candidates = [
    body?.email, body?.customer_email, body?.buyer_email, body?.payer_email,
    body?.customer?.email, body?.buyer?.email,
    body?.order?.buyer_email, body?.order?.customer_email,
    body?.subscription?.email,
  ];
  for (const candidate of candidates) {
    const email = normalizeEmail(candidate);
    if (email) return email;
  }
  return '';
}

function extractOrder(body: any) {
  const order = body?.order || body?.transaction || {};
  return {
    order_number: String(order.order_number || order.number || order.id || body?.order_id || '').slice(0, 80),
    sku: String(order.sku || body?.sku || '').slice(0, 60).toLowerCase(),
    plan_key: String(order.plan || body?.plan || '').slice(0, 40).toLowerCase(),
  };
}

function extractSubscription(body: any) {
  const subscription = body?.subscription || {};
  return {
    id: String(subscription.id || body?.subscription_id || '').slice(0, 120),
    customer_id: String(subscription.customer_id || subscription.customer || body?.customer_id || '').slice(0, 120),
  };
}

function eventIdFor(eventType: string, body: any, email: string, order: any, subscription: any): string {
  const provided = String(body?.event_id || body?.id || body?.eventId || '').trim();
  if (provided) return provided.slice(0, 120);
  // Deterministic fallback: the same logical event always maps to one id.
  return `${eventType}:${email}:${order.order_number}:${subscription.id}`.slice(0, 120);
}

export default async function paymentsWebhook(req: Request): Promise<Response> {
  const base44 = createClientFromRequest(req);
  let marker: any = null;
  try {
    const raw = await req.text();
    let body: any = {};
    try {
      body = raw ? JSON.parse(raw) : {};
    } catch (error) {
      body = {};
    }

    if (!authorizedByProvider(req, body)) {
      const user = await base44.auth.me().catch(() => null);
      if (!user || user.role !== 'admin') {
        return Response.json(
          { error: providerSecretConfigured() ? 'Invalid webhook signature' : 'Webhook secret not configured' },
          { status: 401 }
        );
      }
    }

    const eventType = normalizeEventType(body);
    if (!HANDLED_EVENTS.includes(eventType)) {
      return Response.json({ received: true, ignored: eventType || 'unknown_event' });
    }

    const email = extractEmail(body);
    const order = extractOrder(body);
    const subscription = extractSubscription(body);
    const eventId = eventIdFor(eventType, body, email, order, subscription);

    const existing = await base44.asServiceRole.entities.WebhookEvent.filter({ event_id: eventId });
    const seen = existing || [];
    if (seen.some((row) => row.status === 'processed' || row.status === 'processing')) {
      return Response.json({ received: true, duplicate: true, event: eventType });
    }
    marker = seen[0] || await base44.asServiceRole.entities.WebhookEvent.create({
      event_id: eventId, event_type: eventType, status: 'processing',
    });

    // Identify the member: email first, then the provider's customer id, then an
    // explicit user id if the event carries one.
    let profile = email ? (await findProfileByEmail(base44, email)).profile : null;
    if (!profile && subscription.customer_id) profile = await findProfileByCustomerId(base44, subscription.customer_id);
    if (!profile && body?.user_id) profile = await findProfileForUser(base44, String(body.user_id));

    let result: any;
    if (eventType === 'ORDER_APPROVED') {
      // Voice minute top-up packs use the same ORDER_APPROVED event but are
      // fulfilled differently: purchased minutes are added to the member's
      // VoiceAllowance.seconds_purchased (no plan change, no expiry).
      if (getVoicePack(order.sku)) {
        result = profile
          ? await grantVoiceMinutes(base44, { profile, sku: order.sku })
          : { status: 'no_matching_member' };
      } else {
        const planRow = getSubscriptionPlan(order.sku);
        const plan = planRow?.plan || (KNOWN_PLANS.includes(order.plan_key) ? order.plan_key : 'premium');
        result = await activatePaidPlan(base44, {
          profile,
          plan,
          interval: planRow?.interval || null,
          status: 'active',
          startedAt: new Date().toISOString(),
          subscriptionId: subscription.id,
        });
      }
    } else {
      result = await endPaidPlan(base44, { profile, status: 'canceled', subscriptionId: subscription.id });
    }

    await base44.asServiceRole.entities.WebhookEvent.update(marker.id, {
      status: 'processed',
      processed_at: new Date().toISOString(),
      detail: `${eventType}:${result.status}`.slice(0, 300),
    });

    return Response.json({
      received: true,
      event: eventType,
      result: result.status,
      plan: result.plan || null,
      member_email: profile ? email || null : null,
    });
  } catch (error) {
    console.error('Payments webhook failed', { message: error.message });
    if (marker?.id) {
      try {
        await base44.asServiceRole.entities.WebhookEvent.update(marker.id, {
          status: 'failed',
          processed_at: new Date().toISOString(),
          detail: String(error.message || 'Processing failed').slice(0, 500),
        });
      } catch (logError) {
        console.error('Payments webhook log write failed', { message: logError.message });
      }
    }
    return Response.json({ error: 'Webhook processing failed' }, { status: 400 });
  }
}