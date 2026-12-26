import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import {
  TIP_CONFIG_KEY,
  TIP_DEFAULTS,
  TIP_TERMS,
  TIP_TERMS_VERSION,
  accountStatus,
  loadTipConfig,
  stripeClient,
  stripeKeyMode,
  tipReadiness,
  tipConfigView,
} from "../../shared/stripeConnect.ts";

async function requireAdmin(base44) {
  const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
  if (!user) return { error: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  if (user.role !== "admin") return { error: Response.json({ error: "Forbidden" }, { status: 403 }) };
  return { user };
}

async function configRow(base44) {
  const rows = await base44.asServiceRole.entities.TipPlatformConfig.filter({ config_key: TIP_CONFIG_KEY }, "-created_date", 1);
  return rows[0] || null;
}

function cleanPresets(input, min, max) {
  const list = Array.isArray(input) ? input : [];
  return list
    .map((value) => Math.round(Number(value) || 0))
    .filter((value) => value >= min && value <= max)
    .slice(0, 6);
}

// Admin side of creator tips: the Stripe integration status, the fee and preset
// settings, reporting, connected accounts and refunds.
//
// Live money cannot be switched on until the fee is saved and the tip terms are
// accepted here, and it stays off until the owner turns it on deliberately.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const gate = await requireAdmin(base44);
    if (gate.error) return gate.error;
    const admin = gate.user;

    const body = await req.json().catch(() => ({}));
    const action = String(body.action || "get");
    const keyMode = stripeKeyMode();

    if (action === "save") {
      const current = await loadTipConfig(base44);
      const min = Math.max(50, Math.round(Number(body.min_cents ?? current.min_cents) || 100));
      const max = Math.max(min, Math.round(Number(body.max_cents ?? current.max_cents) || 50000));
      if (max > 500000) return Response.json({ error: "The maximum tip cannot exceed $5,000." }, { status: 400 });

      const bps = Math.round(Number(body.platform_fee_bps ?? current.platform_fee_bps) || 0);
      if (bps < 0 || bps > 5000) return Response.json({ error: "The platform fee must be between 0% and 50%." }, { status: 400 });

      const presets = cleanPresets(body.presets_cents ?? current.presets_cents, min, max);
      if (!presets.length) return Response.json({ error: "Add at least one preset amount inside the min and max." }, { status: 400 });

      const termsAccepted = body.terms_accepted === undefined ? current.terms_accepted : !!body.terms_accepted;
      const liveEnabled = body.live_enabled === undefined ? current.live_enabled : !!body.live_enabled;
      if (liveEnabled && !termsAccepted) {
        return Response.json({ error: "Accept the tip terms before switching live tips on." }, { status: 400 });
      }

      const payload = {
        config_key: TIP_CONFIG_KEY,
        currency: String(body.currency ?? current.currency ?? "usd").toLowerCase().slice(0, 3),
        presets_cents: presets,
        min_cents: min,
        max_cents: max,
        platform_fee_bps: bps,
        fee_configured: true,
        terms_accepted: termsAccepted,
        terms_accepted_by: termsAccepted ? admin.id : "",
        terms_accepted_at: termsAccepted ? new Date().toISOString() : "",
        terms_version: TIP_TERMS_VERSION,
        test_mode: body.test_mode === undefined ? current.test_mode : !!body.test_mode,
        live_enabled: liveEnabled,
        updated_by: admin.id,
        updated_at: new Date().toISOString(),
      };

      const existing = await configRow(base44);
      const saved = existing
        ? await base44.asServiceRole.entities.TipPlatformConfig.update(existing.id, payload)
        : await base44.asServiceRole.entities.TipPlatformConfig.create({ ...TIP_DEFAULTS, ...payload });

      const config = tipConfigView(saved);
      return Response.json({ config, readiness: tipReadiness(config, keyMode) });
    }

    if (action === "refund") {
      if (keyMode === "missing") return Response.json({ error: "Stripe is not connected yet." }, { status: 503 });
      const tipId = String(body.tip_id || "");
      if (!tipId) return Response.json({ error: "tip_id is required" }, { status: 400 });
      const tip = await base44.asServiceRole.entities.CreatorTipPayment.get(tipId).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
      if (!tip) return Response.json({ error: "Tip not found" }, { status: 404 });
      if (!tip.charge_id || !tip.stripe_account_id) return Response.json({ error: "This tip has no charge to refund." }, { status: 400 });
      if (!["paid", "partially_refunded", "disputed"].includes(tip.status)) {
        return Response.json({ error: "Only a paid tip can be refunded." }, { status: 400 });
      }
      const remaining = Number(tip.amount_cents || 0) - Number(tip.refunded_cents || 0);
      if (remaining <= 0) return Response.json({ error: "This tip is already fully refunded." }, { status: 400 });

      const stripe = stripeClient();
      let refund;
      try {
        refund = await stripe.refunds.create({
          charge: tip.charge_id,
          amount: remaining,
          // Takes the refund back from the creator's balance and returns the fee.
          reverse_transfer: true,
          ...(Number(tip.platform_fee_cents || 0) > 0 ? { refund_application_fee: true } : {}),
          metadata: { type: "creator_tip_refund", tip_id: tip.id },
        }, { idempotencyKey: `refund_${tip.id}_${remaining}` });
      } catch (error) {
        console.error("Tip refund failed", { tipId: tip.id, message: error?.message });
        return Response.json({ error: error?.message || "Stripe refused the refund." }, { status: 502 });
      }

      const refunded = Number(tip.refunded_cents || 0) + Number(refund.amount || remaining);
      const updated = await base44.asServiceRole.entities.CreatorTipPayment.update(tip.id, {
        refunded_cents: refunded,
        status: refunded >= Number(tip.amount_cents || 0) ? "refunded" : "partially_refunded",
        refunded_at: new Date().toISOString(),
      });
      return Response.json({ tip: updated, refund_id: refund.id });
    }

    if (action === "sync") {
      if (keyMode === "missing") return Response.json({ error: "Stripe is not connected yet." }, { status: 503 });
      const accountId = String(body.stripe_account_id || "");
      const rows = await base44.asServiceRole.entities.CreatorStripeAccount.filter({ stripe_account_id: accountId }, "-created_date", 1);
      const row = rows[0];
      if (!row) return Response.json({ error: "Account not found" }, { status: 404 });
      const stripe = stripeClient();
      const live = await stripe.accounts.retrieve(row.stripe_account_id);
      const saved = await base44.asServiceRole.entities.CreatorStripeAccount.update(row.id, {
        ...accountStatus(live),
        country: live.country || row.country || "",
        last_synced_at: new Date().toISOString(),
      });
      return Response.json({ account: saved });
    }

    const config = await loadTipConfig(base44);
    const readiness = tipReadiness(config, keyMode);
    const accounts = await base44.asServiceRole.entities.CreatorStripeAccount.filter({}, "-created_date", 100);
    const tips = await base44.asServiceRole.entities.CreatorTipPayment.filter({}, "-created_date", 200);

    const totals = tips.reduce((acc, tip) => {
      const amount = Number(tip.amount_cents || 0);
      const status = tip.status || "pending";
      acc.count += 1;
      if (status === "paid" || status === "partially_refunded") {
        acc.paid_gross_cents += amount;
        acc.platform_fee_cents += Number(tip.platform_fee_cents || 0);
        acc.stripe_fee_cents += Number(tip.stripe_fee_cents || 0);
        acc.platform_net_cents += Number(tip.platform_net_cents || 0);
        acc.creator_net_cents += Number(tip.creator_net_cents || 0);
        acc.paid_count += 1;
      }
      if (status === "refunded" || status === "partially_refunded") acc.refunded_cents += Number(tip.refunded_cents || 0);
      if (status === "disputed") acc.disputed_cents += amount;
      if (status === "pending") acc.pending_count += 1;
      return acc;
    }, { count: 0, paid_count: 0, pending_count: 0, paid_gross_cents: 0, platform_fee_cents: 0, stripe_fee_cents: 0, platform_net_cents: 0, creator_net_cents: 0, refunded_cents: 0, disputed_cents: 0 });

    return Response.json({
      config,
      readiness,
      key_mode: keyMode,
      terms: TIP_TERMS,
      totals: { ...totals, truncated: tips.length >= 200 },
      tips: tips.map((tip) => ({
        id: tip.id,
        creator_username: tip.creator_username || "",
        amount_cents: Number(tip.amount_cents || 0),
        currency: tip.currency || "usd",
        platform_fee_cents: Number(tip.platform_fee_cents || 0),
        stripe_fee_cents: Number(tip.stripe_fee_cents || 0),
        creator_net_cents: Number(tip.creator_net_cents || 0),
        platform_net_cents: Number(tip.platform_net_cents || 0),
        refunded_cents: Number(tip.refunded_cents || 0),
        status: tip.status || "pending",
        mode: tip.mode || "test",
        supporter: tip.viewer_name || "",
        dispute_status: tip.dispute_status || "",
        charge_id: tip.charge_id || "",
        failure_reason: tip.failure_reason || "",
        created_date: tip.created_date,
        paid_at: tip.paid_at || "",
      })),
      accounts: accounts.map((row) => ({
        id: row.id,
        user_id: row.user_id,
        profile_id: row.profile_id,
        stripe_account_id: row.stripe_account_id,
        country: row.country || "",
        status: row.status || "pending",
        charges_enabled: !!row.charges_enabled,
        payouts_enabled: !!row.payouts_enabled,
        details_submitted: !!row.details_submitted,
        disabled_reason: row.disabled_reason || "",
        requirements_due: Array.isArray(row.requirements_due) ? row.requirements_due : [],
        last_synced_at: row.last_synced_at || "",
      })),
    });
  } catch (error) {
    console.error("Admin tip settings failed", { message: error?.message });
    return Response.json({ error: error?.message || "Unable to load tip settings." }, { status: 500 });
  }
}