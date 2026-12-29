import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import { secrets, waitUntil } from "base44:runtime";
import Stripe from "npm:stripe@14.25.0";
import { accountStatus } from "../../shared/stripeConnect.ts";

function readSecret(name) {
  try {
    return secrets.get(name) || "";
  } catch (error) {
    return "";
  }
}

async function notifyCreator(base44, tip) {
  try {
    const creator = await base44.asServiceRole.entities.User.get(tip.creator_user_id);
    if (!creator?.email) return;
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: creator.email,
      template_name: "TipReceived",
      category: "transactional",
      variables: {
        creator_name: creator.full_name || `@${tip.creator_username}`,
        amount: `$${(Number(tip.amount_cents || 0) / 100).toFixed(2)}`,
        net_amount: `$${(Number(tip.creator_net_cents || 0) / 100).toFixed(2)}`,
        supporter: tip.viewer_name || "A supporter",
        message: tip.message || "No note was left.",
        dashboard_url: "https://baddie.id/creator/earnings",
      },
    });
  } catch (error) {
    console.error("Tip notification failed", { tipId: tip.id, message: error?.message });
  }
}

// Reads the charge behind a payment intent so the real Stripe fee can be stored.
// Tips are charged on the platform account, so it is read from there.
async function chargeDetails(stripe, paymentIntentId) {
  if (!paymentIntentId) return {};
  const pi = await stripe.paymentIntents.retrieve(
    String(paymentIntentId),
    { expand: ["latest_charge.balance_transaction"] },
  );
  const charge = pi?.latest_charge;
  if (!charge || typeof charge !== "object") {
    return { paymentIntentId, amount: pi?.amount_received, currency: pi?.currency };
  }
  const balanceTransaction = charge.balance_transaction;
  const fee = balanceTransaction && typeof balanceTransaction === "object" ? Number(balanceTransaction.fee || 0) : 0;
  const transfer = charge.transfer;
  return {
    paymentIntentId,
    amount: pi?.amount_received,
    currency: pi?.currency,
    chargeId: charge.id,
    transferId: typeof transfer === "string" ? transfer : transfer?.id || "",
    receiptUrl: charge.receipt_url || "",
    stripeFee: fee,
    email: charge.billing_details?.email || pi?.receipt_email || "",
  };
}

async function markPaid(base44, tip, details) {
  if (tip.status === "paid") return tip;
  const platformFee = Number(tip.platform_fee_cents || 0);
  const stripeFee = Number(details.stripeFee || 0);
  const updated = await base44.asServiceRole.entities.CreatorTipPayment.update(tip.id, {
    status: "paid",
    paid_at: new Date().toISOString(),
    payment_intent_id: details.paymentIntentId || tip.payment_intent_id || "",
    charge_id: details.chargeId || "",
    transfer_id: details.transferId || "",
    receipt_url: details.receiptUrl || "",
    stripe_fee_cents: stripeFee,
    platform_net_cents: platformFee - stripeFee,
    creator_net_cents: Number(tip.amount_cents || 0) - platformFee,
    viewer_email: details.email || tip.viewer_email || "",
    failure_reason: "",
  });
  waitUntil(notifyCreator(base44, updated));
  return updated;
}

async function processEvent(base44, stripe, event) {
  const object = event.data.object;

  if (event.type === "account.updated") {
    const rows = await base44.asServiceRole.entities.CreatorStripeAccount.filter({ stripe_account_id: object.id }, "-created_date", 1);
    const row = rows[0];
    if (!row) return;
    await base44.asServiceRole.entities.CreatorStripeAccount.update(row.id, {
      ...accountStatus(object),
      country: object.country || row.country || "",
      default_currency: object.default_currency || row.default_currency || "",
      last_synced_at: new Date().toISOString(),
    });
    return;
  }

  if (event.type === "checkout.session.completed") {
    if (object.metadata?.type !== "creator_tip") return;
    const rows = await base44.asServiceRole.entities.CreatorTipPayment.filter({ checkout_session_id: object.id }, "-created_date", 1);
    const tip = rows[0];
    if (!tip || tip.status === "paid") return;
    if (object.payment_status !== "paid") return;
    if (Number(object.amount_total) !== Number(tip.amount_cents) || String(object.currency) !== String(tip.currency)) {
      await base44.asServiceRole.entities.CreatorTipPayment.update(tip.id, {
        status: "failed",
        failure_reason: "The payment amount or currency did not match this tip.",
      });
      return;
    }
    if (!!tip.livemode !== !!event.livemode) {
      await base44.asServiceRole.entities.CreatorTipPayment.update(tip.id, {
        status: "failed",
        failure_reason: "The payment mode did not match this tip.",
      });
      return;
    }
    const details = await chargeDetails(stripe, object.payment_intent);
    await markPaid(base44, tip, { ...details, email: object.customer_details?.email || details.email });
    return;
  }

  if (event.type === "payment_intent.succeeded") {
    if (object.metadata?.type !== "creator_tip") return;
    const tipId = object.metadata?.tip_id;
    if (!tipId) return;
    const tip = await base44.asServiceRole.entities.CreatorTipPayment.get(tipId).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!tip || tip.status === "paid") return;
    if (Number(object.amount_received) !== Number(tip.amount_cents) || String(object.currency) !== String(tip.currency)) return;
    if (!!tip.livemode !== !!event.livemode) return;
    const details = await chargeDetails(stripe, object.id);
    await markPaid(base44, tip, details);
    return;
  }

  if (event.type === "checkout.session.expired") {
    const rows = await base44.asServiceRole.entities.CreatorTipPayment.filter({ checkout_session_id: object.id }, "-created_date", 1);
    const tip = rows[0];
    if (tip && tip.status === "pending") {
      await base44.asServiceRole.entities.CreatorTipPayment.update(tip.id, {
        status: "canceled",
        failure_reason: "The payment page expired before it was paid.",
      });
    }
    return;
  }

  if (event.type === "charge.refunded") {
    const rows = await base44.asServiceRole.entities.CreatorTipPayment.filter({ payment_intent_id: String(object.payment_intent || "") }, "-created_date", 1);
    const tip = rows[0];
    if (!tip) return;
    const refunded = Number(object.amount_refunded || 0);
    await base44.asServiceRole.entities.CreatorTipPayment.update(tip.id, {
      refunded_cents: refunded,
      status: refunded >= Number(tip.amount_cents) ? "refunded" : "partially_refunded",
      refunded_at: new Date().toISOString(),
    });
    return;
  }

  if (event.type === "charge.dispute.created" || event.type === "charge.dispute.closed") {
    const rows = await base44.asServiceRole.entities.CreatorTipPayment.filter({ charge_id: String(object.charge || "") }, "-created_date", 1);
    const tip = rows[0];
    if (!tip) return;
    const closed = event.type === "charge.dispute.closed";
    const won = closed && object.status === "won";
    await base44.asServiceRole.entities.CreatorTipPayment.update(tip.id, {
      status: won ? "paid" : "disputed",
      dispute_status: String(object.status || "needs_response").slice(0, 60),
      dispute_reason: String(object.reason || "").slice(0, 200),
    });
  }
}

// Tip payments arrive from the platform account and creator payout status from
// connected accounts. Stripe gives each kind its own endpoint and signing secret,
// so the event is accepted when any one of the saved secrets verifies it.
async function verifyEvent(stripe, rawBody, signature, webhookSecrets) {
  let failure = null;
  for (const secret of webhookSecrets) {
    try {
      return await stripe.webhooks.constructEventAsync(rawBody, signature, secret);
    } catch (error) {
      failure = error;
    }
  }
  throw failure;
}

// Stripe Connect webhook. Everything that moves a tip out of "pending" happens
// here and nowhere else: the signature is verified, the amount, currency and
// mode must match the stored tip, and each event id is processed once.
export default async function (req: Request): Promise<Response> {
  const base44 = createClientFromRequest(req);
  let marker = null;
  try {
    const signature = req.headers.get("stripe-signature");
    const rawBody = await req.text();
    const key = readSecret("STRIPE_SECRET_KEY");
    const webhookSecrets = ["STRIPE_TIPS_WEBHOOK_SECRET", "STRIPE_CONNECT_WEBHOOK_SECRET", "STRIPE_WEBHOOK_SECRET"].map(readSecret).filter(Boolean);
    if (!key || !webhookSecrets.length || !signature) {
      return Response.json({ error: "Stripe Connect webhook is not configured" }, { status: 503 });
    }

    const stripe = new Stripe(key);
    const event = await verifyEvent(stripe, rawBody, signature, webhookSecrets);
    // stripeWebhook receives the same platform events and logs them by event id,
    // so this function keeps its own marker or it would skip every tip as seen.
    const markerId = `tips:${event.id}`;

    const existing = await base44.asServiceRole.entities.WebhookEvent.filter({ event_id: markerId });
    if (existing.some((item) => item.status === "processed" || item.status === "processing")) {
      return Response.json({ received: true, duplicate: true });
    }
    marker = existing[0] || await base44.asServiceRole.entities.WebhookEvent.create({
      event_id: markerId,
      event_type: event.type,
      status: "processing",
    });

    await processEvent(base44, stripe, event);

    await base44.asServiceRole.entities.WebhookEvent.update(marker.id, {
      status: "processed",
      processed_at: new Date().toISOString(),
      detail: event.account ? `connect:${event.account}` : "",
    });
    return Response.json({ received: true });
  } catch (error) {
    console.error("Stripe Connect webhook failed", { message: error?.message });
    if (marker?.id) {
      await base44.asServiceRole.entities.WebhookEvent.update(marker.id, {
        status: "failed",
        processed_at: new Date().toISOString(),
        detail: String(error?.message || "Processing failed").slice(0, 500),
      });
    }
    return Response.json({ error: "Webhook processing failed" }, { status: 400 });
  }
}