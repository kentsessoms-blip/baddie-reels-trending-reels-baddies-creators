import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    if (!body.order_id) return Response.json({ error: "order_id required" }, { status: 400 });

    const order = await base44.entities.CardOrder.get(body.order_id);
    if (!order) return Response.json({ error: "Order not found" }, { status: 404 });
    if (order.user_id !== user.id) return Response.json({ error: "Not your order" }, { status: 403 });
    if (!order.included_benefit) return Response.json({ error: "Not an included card order" }, { status: 400 });

    // Idempotency: already submitted or beyond
    if (["submitted", "production", "shipped", "delivered"].includes(order.order_flow_status)) {
      return Response.json({ order, idempotent: true });
    }

    // Verify all fulfillment gates
    if (order.approval_status !== "approved") {
      return Response.json({ error: "You must approve your card proof before submitting.", code: "proof_required" }, { status: 400 });
    }
    if (!order.card_code || !order.nfc_url) {
      return Response.json({ error: "Card code and destination URL must be set.", code: "no_card_code" }, { status: 400 });
    }
    const shippingValid = !!(order.shipping_name && order.shipping_address_line1 && order.shipping_city && order.shipping_postcode && order.shipping_country_code === "US");
    if (!shippingValid) {
      return Response.json({ error: "A validated U.S. shipping address is required.", code: "shipping_required" }, { status: 400 });
    }
    if (order.payment_status !== "paid") {
      return Response.json({ error: "Payment must be verified before submitting.", code: "payment_required" }, { status: 400 });
    }

    // Submit to admin fulfillment queue — do NOT claim Tap Tag submission
    const updated = await base44.asServiceRole.entities.CardOrder.update(order.id, {
      order_flow_status: "submitted",
      fulfillment_state: "fulfillment_pending",
      fulfillment_audit: [...(order.fulfillment_audit || []), {
        timestamp: new Date().toISOString(),
        state: "submitted",
        detail: "Order submitted to admin fulfillment queue (no automated supplier API — manual processing required)"
      }]
    });

    return Response.json({ order: updated, submitted: true });
  } catch (error) {
    console.error("Submit failed", { message: error.message });
    return Response.json({ error: "Unable to submit order", code: "server_error" }, { status: 500 });
  }
}