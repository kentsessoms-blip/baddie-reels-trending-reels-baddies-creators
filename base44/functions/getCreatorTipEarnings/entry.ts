import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import {
  TIP_TERMS,
  accountStatus,
  loadTipConfig,
  storedAccountView,
  stripeClient,
  stripeKeyMode,
  tipReadiness,
} from "../../shared/stripeConnect.ts";

function sumFor(buckets, currency) {
  const match = (buckets || []).find((bucket) => String(bucket.currency || "").toLowerCase() === currency);
  return match ? Number(match.amount || 0) : 0;
}

function safeTip(tip) {
  return {
    id: tip.id,
    amount_cents: Number(tip.amount_cents || 0),
    currency: tip.currency || "usd",
    platform_fee_cents: Number(tip.platform_fee_cents || 0),
    stripe_fee_cents: Number(tip.stripe_fee_cents || 0),
    creator_net_cents: Number(tip.creator_net_cents || 0),
    refunded_cents: Number(tip.refunded_cents || 0),
    status: tip.status || "pending",
    mode: tip.mode || "test",
    message: tip.message || "",
    supporter: tip.viewer_name || "",
    reel_id: tip.reel_id || "",
    dispute_status: tip.dispute_status || "",
    dispute_reason: tip.dispute_reason || "",
    receipt_url: tip.receipt_url || "",
    created_date: tip.created_date,
    paid_at: tip.paid_at || "",
  };
}

// A creator's own tip money: what Stripe is holding for them, what has been paid
// out, and every tip with its status. The balance and payouts come straight from
// the connected account, so nothing here is an estimate.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Sign in to see your earnings." }, { status: 401 });

    const config = await loadTipConfig(base44);
    const keyMode = stripeKeyMode();
    const state = tipReadiness(config, keyMode);

    const profiles = await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: user.id }, "-created_date", 1);
    const profile = profiles[0] || null;

    const accountRows = await base44.asServiceRole.entities.CreatorStripeAccount.filter({ user_id: user.id }, "-created_date", 1);
    const account = accountRows[0] || null;

    let view = storedAccountView(account);
    let balance = { currency: config.currency, available_cents: 0, pending_cents: 0 };
    let payouts = [];
    let stripeError = "";

    if (account && keyMode !== "missing") {
      try {
        const stripe = stripeClient();
        const live = await stripe.accounts.retrieve(account.stripe_account_id);
        const mapped = accountStatus(live);
        const saved = await base44.asServiceRole.entities.CreatorStripeAccount.update(account.id, {
          ...mapped,
          country: live.country || account.country || "",
          default_currency: live.default_currency || account.default_currency || "",
          last_synced_at: new Date().toISOString(),
        });
        view = storedAccountView(saved);

        const stripeBalance = await stripe.balance.retrieve({ stripeAccount: account.stripe_account_id });
        balance = {
          currency: config.currency,
          available_cents: sumFor(stripeBalance.available, config.currency),
          pending_cents: sumFor(stripeBalance.pending, config.currency),
        };

        const payoutList = await stripe.payouts.list({ limit: 10 }, { stripeAccount: account.stripe_account_id });
        payouts = (payoutList.data || []).map((payout) => ({
          id: payout.id,
          amount_cents: Number(payout.amount || 0),
          currency: payout.currency || config.currency,
          status: payout.status || "pending",
          arrival_date: payout.arrival_date ? new Date(payout.arrival_date * 1000).toISOString() : "",
          method: payout.method || "",
          failure_message: payout.failure_message || "",
        }));
      } catch (error) {
        stripeError = "Stripe could not be reached just now. Your recorded tips are still shown below.";
        console.error("Creator tip balance failed", { message: error?.message });
      }
    }

    const all = await base44.asServiceRole.entities.CreatorTipPayment.filter({ creator_user_id: user.id }, "-created_date", 500);
    const totals = all.reduce((acc, tip) => {
      const amount = Number(tip.amount_cents || 0);
      const status = tip.status || "pending";
      if (status === "paid" || status === "partially_refunded") {
        acc.paid_gross_cents += amount;
        acc.paid_net_cents += Number(tip.creator_net_cents || 0);
        acc.platform_fee_cents += Number(tip.platform_fee_cents || 0);
        acc.stripe_fee_cents += Number(tip.stripe_fee_cents || 0);
        acc.paid_count += 1;
      }
      if (status === "refunded") acc.refunded_cents += Number(tip.refunded_cents || amount);
      if (status === "partially_refunded") acc.refunded_cents += Number(tip.refunded_cents || 0);
      if (status === "disputed") acc.disputed_cents += amount;
      if (status === "pending") acc.pending_count += 1;
      return acc;
    }, { paid_gross_cents: 0, paid_net_cents: 0, platform_fee_cents: 0, stripe_fee_cents: 0, paid_count: 0, refunded_cents: 0, disputed_cents: 0, pending_count: 0 });

    return Response.json({
      creator: profile ? { username: profile.username, display_name: profile.display_name || "" } : null,
      account: { ...view, country: account?.country || "", dashboard_available: view.status === "active" || view.details_submitted },
      balance,
      payouts,
      totals: { ...totals, truncated: all.length >= 500 },
      tips: all.slice(0, 60).map(safeTip),
      platform: {
        allowed: state.allowed,
        reason: state.reason,
        message: state.message,
        live: state.live,
        key_mode: keyMode,
        currency: config.currency,
        fee_bps: config.platform_fee_bps,
        fee_configured: config.fee_configured,
        live_enabled: config.live_enabled,
        test_mode: config.test_mode,
      },
      terms: TIP_TERMS,
      stripe_error: stripeError,
    });
  } catch (error) {
    console.error("Creator tip earnings failed", { message: error?.message });
    return Response.json({ error: "Unable to load your tip earnings right now." }, { status: 500 });
  }
}