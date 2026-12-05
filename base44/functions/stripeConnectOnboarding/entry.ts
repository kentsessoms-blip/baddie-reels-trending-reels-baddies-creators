import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import {
  accountStatus,
  appOrigin,
  eligibleForTips,
  loadTipConfig,
  storedAccountView,
  stripeClient,
  stripeKeyMode,
  tipReadiness,
} from "../../shared/stripeConnect.ts";

async function accountRow(base44, query) {
  const rows = await base44.asServiceRole.entities.CreatorStripeAccount.filter(query, "-created_date", 1);
  return rows[0] || null;
}

async function syncAccount(base44, stripe, row) {
  const account = await stripe.accounts.retrieve(row.stripe_account_id);
  const mapped = accountStatus(account);
  const saved = await base44.asServiceRole.entities.CreatorStripeAccount.update(row.id, {
    ...mapped,
    country: account.country || row.country || "",
    default_currency: account.default_currency || row.default_currency || "",
    last_synced_at: new Date().toISOString(),
  });
  return saved;
}

// Creator payout setup through Stripe Connect Express.
//
//   public_status  -> whether a creator can take tips (no auth, minimal fields)
//   status         -> the signed-in creator's own payout status
//   start          -> create/reuse the Express account and return an onboarding link
//   refresh        -> re-read the account from Stripe
//   dashboard      -> a Stripe Express dashboard link
//
// Identity, country and bank verification happen on Stripe's hosted onboarding.
// This app never sees or stores those details.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || "status");
    const config = await loadTipConfig(base44);
    const keyMode = stripeKeyMode();
    const state = tipReadiness(config, keyMode);

    if (action === "public_status") {
      const username = String(body.username || "").replace(/^@/, "").trim().toLowerCase();
      if (!username) return Response.json({ error: "username is required" }, { status: 400 });
      const profiles = await base44.asServiceRole.entities.BaddieProfile.filter({ username }, "-created_date", 1);
      const profile = profiles[0];
      if (!profile?.created_by_id) return Response.json({ eligible: false });
      const row = await accountRow(base44, { user_id: profile.created_by_id });
      return Response.json({
        eligible: eligibleForTips(row),
        owner_user_id: profile.created_by_id,
        username: profile.username,
        currency: config.currency,
        presets_cents: config.presets_cents,
        min_cents: config.min_cents,
        max_cents: config.max_cents,
        live: state.live,
        checkout_allowed: state.allowed,
      });
    }

    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Sign in to manage payouts." }, { status: 401 });

    const profiles = await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: user.id }, "-created_date", 1);
    const profile = profiles[0];
    if (!profile) return Response.json({ error: "Create your Baddie Profile before setting up payouts." }, { status: 400 });

    let row = await accountRow(base44, { user_id: user.id });
    const stripe = keyMode === "missing" ? null : stripeClient();

    if (action === "start") {
      if (!stripe) return Response.json({ error: "Stripe is not connected yet. The owner needs to add the Stripe key." }, { status: 503 });
      if (!row) {
        const country = String(body.country || "").trim().toUpperCase();
        if (!/^[A-Z]{2}$/.test(country)) {
          return Response.json({ error: "Choose the country where you will receive payouts." }, { status: 400 });
        }
        const account = await stripe.accounts.create({
          type: "express",
          country,
          email: user.email || undefined,
          capabilities: { transfers: { requested: true }, card_payments: { requested: true } },
          metadata: { user_id: user.id, profile_id: profile.id, username: profile.username },
        });
        row = await base44.asServiceRole.entities.CreatorStripeAccount.create({
          user_id: user.id,
          profile_id: profile.id,
          stripe_account_id: account.id,
          country: account.country || country,
          default_currency: account.default_currency || "",
          onboarding_started_at: new Date().toISOString(),
          last_synced_at: new Date().toISOString(),
          ...accountStatus(account),
        });
      }
      const origin = appOrigin(req);
      const link = await stripe.accountLinks.create({
        account: row.stripe_account_id,
        refresh_url: `${origin}/creator/earnings?connect=refresh`,
        return_url: `${origin}/creator/earnings?connect=done`,
        type: "account_onboarding",
      });
      return Response.json({ url: link.url });
    }

    if (action === "refresh" && row && stripe) {
      row = await syncAccount(base44, stripe, row);
    }

    if (action === "dashboard") {
      if (!stripe || !row) return Response.json({ error: "Set up payouts first." }, { status: 400 });
      const link = await stripe.accounts.createLoginLink(row.stripe_account_id);
      return Response.json({ url: link.url });
    }

    if (row && stripe && action === "status") {
      const stale = !row.last_synced_at || Date.now() - new Date(row.last_synced_at).getTime() > 5 * 60 * 1000;
      if (stale) {
        try {
          row = await syncAccount(base44, stripe, row);
        } catch (error) {
          console.error("Stripe account sync failed", { message: error?.message });
        }
      }
    }

    return Response.json({
      account: storedAccountView(row),
      platform: {
        allowed: state.allowed,
        reason: state.reason,
        message: state.message,
        live: state.live,
        key_mode: keyMode,
        currency: config.currency,
        presets_cents: config.presets_cents,
        min_cents: config.min_cents,
        max_cents: config.max_cents,
        fee_bps: config.platform_fee_bps,
        fee_configured: config.fee_configured,
        terms_accepted: config.terms_accepted,
        live_enabled: config.live_enabled,
        test_mode: config.test_mode,
      },
      profile: { username: profile.username, display_name: profile.display_name || "" },
    });
  } catch (error) {
    console.error("Stripe Connect onboarding failed", { message: error?.message });
    return Response.json({ error: error?.message || "Unable to reach Stripe right now." }, { status: 500 });
  }
}