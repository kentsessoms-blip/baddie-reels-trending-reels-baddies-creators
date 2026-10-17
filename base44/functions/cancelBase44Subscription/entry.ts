import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import { wixRequest } from "../../shared/base44Payments.ts";

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });
    const purchases = await base44.asServiceRole.entities.Base44Purchase.filter({ user_id: user.id, status: "paid" }, "-updated_date", 1);
    const purchase = purchases[0];
    if (!purchase?.subscription_id) return Response.json({ error: "No active Base44 Payments subscription found" }, { status: 404 });

    await wixRequest(`/payments/base44/v1/subscriptions/${encodeURIComponent(purchase.subscription_id)}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subscription_id: purchase.subscription_id, immediate: false }),
    });
    await base44.asServiceRole.entities.Base44Purchase.update(purchase.id, { status: "canceling" });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Base44 Payments cancellation failed", { message: error.message });
    return Response.json({ error: error.message || "Unable to cancel subscription" }, { status: 500 });
  }
}