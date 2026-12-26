import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import { appUrl, premiumCheckoutPayload, PREMIUM_PRODUCT_ID, wixRequest, membershipsEnabled } from "../../shared/base44Payments.ts";
import { membershipCheckoutPlan, membershipRows, memberHasPaidPlan } from "../../shared/membershipCatalog.ts";
import { loadPremiumPromo } from "../../shared/premiumPromo.ts";

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    const body = await req.json().catch(() => ({}));
    const productId = body?.productId;
    const plan = membershipCheckoutPlan(productId);
    const launch = membershipsEnabled();
    if (productId !== PREMIUM_PRODUCT_ID && !plan) return Response.json({ error: "Invalid product" }, { status: 400 });
    if (plan && !launch) return Response.json({ error: "VIP checkout is not available yet." }, { status: 503 });
    if (productId === PREMIUM_PRODUCT_ID && launch) return Response.json({ error: "New members can choose VIP in Billing." }, { status: 409 });
    const promo = await loadPremiumPromo(base44);
    if (promo.active) return Response.json({ error: "Premium is free for all members through Nov 18, 2026. No checkout is needed.", code: "premium_promo_active" }, { status: 409 });
    if (!user?.id) return Response.json({ error: "Sign in from your dashboard to activate Premium after checkout." }, { status: 400 });

    const profiles = await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: user.id }, "-created_date", 1);
    const profile = membershipRows(profiles)[0] || null;
    if (plan) {
      if (!profile) return Response.json({ error: "Complete your creator profile before upgrading." }, { status: 409 });
      if (memberHasPaidPlan(profile)) return Response.json({ error: "Manage your existing membership instead of buying another." }, { status: 409 });
      const purchases = await base44.asServiceRole.entities.Base44Purchase.filter({ user_id: user.id }, "-created_date", 100);
      if (membershipRows(purchases).some((purchase) => ["pending", "paid", "canceling"].includes(purchase.status))) {
        return Response.json({ error: "An existing membership checkout or subscription needs attention. Contact support before starting another." }, { status: 409 });
      }
    }
    const result = await wixRequest("/payments/platform/v1/checkout-sessions/construct", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(premiumCheckoutPayload(appUrl(req), {
        email: user.email || undefined,
        firstName: String(user.full_name || "").split(" ")[0] || undefined,
        lastName: String(user.full_name || "").split(" ").slice(1).join(" ") || undefined,
      }, plan || undefined)),
    });
    const checkoutSession = result?.checkoutSession;
    if (!checkoutSession?.id || !checkoutSession?.redirectUrl) throw new Error("Base44 Payments did not return a checkout session");

    await base44.asServiceRole.entities.Base44Purchase.create({
      user_id: user.id,
      profile_id: profile?.id || "",
      product_id: productId,
      ...(plan ? { amount: (plan.amount / 100).toFixed(2), currency: "USD" } : {}),
      plan: "premium",
      checkoutSessionId: checkoutSession.id,
      status: "pending",
    });
    return Response.json({ redirectUrl: checkoutSession.redirectUrl });
  } catch (error) {
    console.error("Base44 Payments checkout failed", { message: error.message });
    return Response.json({ error: error.message || "Unable to start checkout" }, { status: 500 });
  }
}