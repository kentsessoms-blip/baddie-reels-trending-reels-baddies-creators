import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import jwt from "npm:jsonwebtoken@9.0.2";
import { secrets } from "base44:runtime";
import { membershipCheckoutPlan, membershipRows } from "../../shared/membershipCatalog.ts";
import { tipPaymentMatches } from "../../shared/tips.ts";

const ORDER_APPROVED = "wix.ecom.v1.order_approved";
const CANCELED = "wix.ecom.subscription_contracts.v1.subscription_contract_canceled";
const EXPIRED = "wix.ecom.subscription_contracts.v1.subscription_contract_expired";

function eventFromJwt(raw: string) {
  const publicKey = secrets.get("WIX_CHECKOUT_WEBHOOK_PUBLIC_KEY");
  if (!publicKey) throw new Error("Base44 Payments webhook key is not configured");
  const payload: any = jwt.verify(raw, publicKey, { algorithms: ["RS256"] });
  const envelope = JSON.parse(String(payload?.data || ""));
  const eventData = JSON.parse(String(envelope?.data || ""));
  return { type: envelope?.eventType, body: eventData?.actionEvent?.body };
}

export default async function(req: Request): Promise<Response> {
  try {
    const raw = await req.text();
    const event = eventFromJwt(raw);
    const base44 = createClientFromRequest(req);

    if (event.type === ORDER_APPROVED) {
      const order = event.body?.order;
      const checkoutId = String(order?.checkoutId || "");
      if (!checkoutId) return Response.json({ error: "Missing checkout ID" }, { status: 400 });

      // A one-time creator tip is settled by the same approved order event. It is
      // confirmed only when the paid total matches, to the cent, the amount this
      // app recorded when it created the checkout.
      const tips = await base44.asServiceRole.entities.CreatorTip.filter({ checkout_session_id: checkoutId }, "-created_date", 1);
      const tip = tips[0];
      if (tip) {
        if (tip.status === "paid") return Response.json({ received: true, duplicate: true });
        if (!tipPaymentMatches(order, tip)) {
          console.error("Creator tip order did not match the recorded amount", {
            checkoutId,
            orderId: order?.id,
            expectedCents: tip.amount_cents,
            paidAmount: order?.priceSummary?.total?.amount,
            paidCurrency: order?.currency,
          });
          return Response.json({ received: true, pending: true });
        }
        await base44.asServiceRole.entities.CreatorTip.update(tip.id, {
          status: "paid",
          order_id: String(order?.id || ""),
          tipper_email: tip.tipper_email || String(order?.buyerInfo?.email || ""),
          paid_at: new Date().toISOString(),
        });
        return Response.json({ received: true, tip: true });
      }

      const purchases = await base44.asServiceRole.entities.Base44Purchase.filter({ checkoutSessionId: checkoutId }, "-created_date", 1);
      const purchase = purchases[0];
      if (!purchase) return Response.json({ received: true });
      if (["paid", "canceled", "ended"].includes(purchase.status)) return Response.json({ received: true, duplicate: true });

      const newPlan = membershipCheckoutPlan(purchase.product_id);
      // The signed order must match the server-owned price and paid status.
      // Existing Premium orders keep their existing settlement path.
      if (newPlan && !tipPaymentMatches(order, { amount_cents: newPlan.amount, currency: "USD" })) {
        return Response.json({ error: "Membership payment is not confirmed" }, { status: 409 });
      }

      const subscriptionId = order?.lineItems?.find((item: any) => item?.subscriptionInfo?.id)?.subscriptionInfo?.id;
      if (!subscriptionId) return Response.json({ error: "Missing subscription ID" }, { status: 400 });
      const profile = purchase.profile_id ? await base44.asServiceRole.entities.BaddieProfile.get(purchase.profile_id) : null;
      if (!profile || (newPlan && profile.created_by_id !== purchase.user_id)) return Response.json({ error: "Profile not found" }, { status: 400 });

      if (!profile.membership_comped) await base44.asServiceRole.entities.BaddieProfile.update(profile.id, {
        subscription_plan: "premium",
        subscription_status: "active",
        subscription_interval: newPlan?.interval === "year" ? "yearly" : "monthly",
        subscription_started_at: profile.subscription_started_at || new Date().toISOString(),
        is_pro: true,
      });
      await base44.asServiceRole.entities.Base44Purchase.update(purchase.id, {
        subscription_id: subscriptionId,
        status: "paid",
        order_id: String(order?.id || ""),
        amount: String(order?.priceSummary?.total?.amount || ""),
        currency: String(order?.currency || "USD"),
        buyer_email: String(order?.buyerInfo?.email || ""),
        activated_at: new Date().toISOString(),
      });
      return Response.json({ received: true });
    }

    if (event.type === CANCELED || event.type === EXPIRED) {
      const subscriptionId = String(event.body?.subscriptionContract?.id || "");
      if (!subscriptionId) return Response.json({ error: "Missing subscription ID" }, { status: 400 });
      const purchases = await base44.asServiceRole.entities.Base44Purchase.filter({ subscription_id: subscriptionId }, "-updated_date", 1);
      const purchase = purchases[0];
      if (!purchase || ["canceled", "ended"].includes(purchase.status)) return Response.json({ received: true });
      const profile = purchase.profile_id ? await base44.asServiceRole.entities.BaddieProfile.get(purchase.profile_id) : null;
      const otherPaid = await base44.asServiceRole.entities.Base44Purchase.filter({ user_id: purchase.user_id, status: "paid" }, "-updated_date", 100);
      const hasOtherPaid = membershipRows(otherPaid).some((row: any) => row.id !== purchase.id && row.subscription_id);
      if (profile && !profile.membership_comped && !hasOtherPaid) {
        await base44.asServiceRole.entities.BaddieProfile.update(profile.id, {
          subscription_plan: "free", subscription_status: "canceled", is_pro: false,
        });
      }
      await base44.asServiceRole.entities.Base44Purchase.update(purchase.id, {
        status: event.type === CANCELED ? "canceled" : "ended", canceled_at: new Date().toISOString(),
      });
      return Response.json({ received: true });
    }

    return Response.json({ received: true, ignored: true });
  } catch (error) {
    console.error("Base44 Payments webhook failed", { message: error.message });
    return Response.json({ error: "Webhook verification or processing failed" }, { status: 400 });
  }
}