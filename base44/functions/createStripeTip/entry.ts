import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import {
  TIP_MAX_MESSAGE,
  appOrigin,
  eligibleForTips,
  loadTipConfig,
  splitTip,
  stripeClient,
  stripeKeyMode,
  tipReadiness,
} from "../../shared/stripeConnect.ts";

// Starts a one-time creator tip.
//
// The viewer sends only a handle, an amount in cents, an optional note and the
// reel they came from. The creator, the currency, the platform fee and the
// Stripe account are resolved here, and the money is routed to the creator's
// connected account as a destination charge with the platform fee as an
// application fee. Nothing is marked paid here: only the Stripe webhook can do
// that, after it verifies the payment.
//
// Checkout is public: a fan can tip without an account, and Stripe collects
// their details on its own payment page.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const user = await base44.auth.me().catch(() => null);

    const config = await loadTipConfig(base44);
    const keyMode = stripeKeyMode();
    const state = tipReadiness(config, keyMode);
    if (!state.allowed) return Response.json({ error: state.message, code: state.reason }, { status: 409 });

    const username = String(body.username || "").replace(/^@/, "").trim().toLowerCase();
    if (!username) return Response.json({ error: "Choose a creator to tip." }, { status: 400 });

    const amount = Math.round(Number(body.amount_cents) || 0);
    if (amount < config.min_cents || amount > config.max_cents) {
      return Response.json({
        error: `Tips are between $${(config.min_cents / 100).toFixed(2)} and $${(config.max_cents / 100).toFixed(2)}.`,
      }, { status: 400 });
    }
    if (amount < 50) return Response.json({ error: "The smallest payment Stripe accepts is $0.50." }, { status: 400 });

    const message = String(body.message || "").trim().slice(0, TIP_MAX_MESSAGE);
    const reelId = String(body.reel_id || "").trim().slice(0, 64);

    const profiles = await base44.asServiceRole.entities.BaddieProfile.filter({ username }, "-created_date", 1);
    const profile = profiles[0];
    if (!profile?.created_by_id || profile.visibility === "private") {
      return Response.json({ error: "That creator can't receive tips right now." }, { status: 404 });
    }
    if (user?.id && user.id === profile.created_by_id) {
      return Response.json({ error: "You can't tip your own profile." }, { status: 400 });
    }

    const accounts = await base44.asServiceRole.entities.CreatorStripeAccount.filter(
      { user_id: profile.created_by_id },
      "-created_date",
      1,
    );
    const account = accounts[0];
    if (!eligibleForTips(account)) {
      return Response.json({ error: "This creator isn't able to receive tips yet." }, { status: 409 });
    }

    const money = splitTip(amount, config.platform_fee_bps);
    const idempotencyKey = String(body.client_token || "").slice(0, 80) || crypto.randomUUID();

    const tip = await base44.asServiceRole.entities.CreatorTipPayment.create({
      profile_id: profile.id,
      creator_user_id: profile.created_by_id,
      creator_username: profile.username,
      viewer_user_id: user?.id || "",
      viewer_name: user?.full_name || "",
      viewer_email: user?.email || "",
      reel_id: reelId,
      amount_cents: money.amount,
      currency: config.currency,
      platform_fee_bps: config.platform_fee_bps,
      platform_fee_cents: money.platform_fee_cents,
      creator_net_cents: money.creator_net_cents,
      stripe_fee_cents: 0,
      platform_net_cents: money.platform_fee_cents,
      status: "pending",
      mode: state.live ? "live" : "test",
      livemode: state.live,
      stripe_account_id: account.stripe_account_id,
      message,
      idempotency_key: idempotencyKey,
      terms_version: config.terms_version,
    });

    const stripe = stripeClient();
    const origin = appOrigin(req);

    let session;
    try {
      session = await stripe.checkout.sessions.create({
        mode: "payment",
        submit_type: "pay",
        line_items: [{
          quantity: 1,
          price_data: {
            currency: config.currency,
            unit_amount: money.amount,
            product_data: {
              name: `Tip for @${profile.username}`,
              description: "A one-time tip that supports this creator directly.",
            },
          },
        }],
        payment_intent_data: {
          description: `Tip for @${profile.username}`,
          metadata: {
            type: "creator_tip",
            tip_id: tip.id,
            creator_user_id: profile.created_by_id,
            username: profile.username,
          },
          transfer_data: { destination: account.stripe_account_id },
          ...(money.platform_fee_cents > 0 ? { application_fee_amount: money.platform_fee_cents } : {}),
        },
        metadata: { type: "creator_tip", tip_id: tip.id, username: profile.username },
        customer_email: user?.email || undefined,
        success_url: `${origin}/tip/thank-you?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/reels-tv/creator/${encodeURIComponent(profile.username)}?tip=canceled`,
      // Created on the platform account: transfer_data sends the money on to the
      // creator, so this must not also run as the creator's account.
      }, { idempotencyKey: `tip_${tip.id}` });
    } catch (error) {
      console.error("Stripe tip checkout failed", { tipId: tip.id, message: error?.message });
      await base44.asServiceRole.entities.CreatorTipPayment.update(tip.id, {
        status: "failed",
        failure_reason: String(error?.message || "Checkout could not be created").slice(0, 300),
      });
      return Response.json({ error: "The payment page could not be opened. Nothing was charged." }, { status: 502 });
    }

    await base44.asServiceRole.entities.CreatorTipPayment.update(tip.id, { checkout_session_id: session.id });

    return Response.json({ url: session.url, tip_id: tip.id, mode: state.live ? "live" : "test" });
  } catch (error) {
    console.error("Create creator tip failed", { message: error?.message });
    return Response.json({ error: "Unable to start the tip." }, { status: 500 });
  }
}