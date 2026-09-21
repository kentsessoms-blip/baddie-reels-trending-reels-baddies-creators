import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json();
    if (!body.order_id) return Response.json({ error: "order_id required" }, { status: 400 });

    const order = await base44.asServiceRole.entities.CardOrder.get(body.order_id);
    if (!order) return Response.json({ error: "Order not found" }, { status: 404 });

    const now = new Date().toISOString();
    const flowStatus = body.order_flow_status || order.order_flow_status;
    const updates: any = {
      tracking_entered_at: now,
      tracking_entered_by: user.id,
      order_flow_status: flowStatus,
      fulfillment_audit: [...(order.fulfillment_audit || []), {
        timestamp: now,
        state: flowStatus,
        detail: `Updated by admin ${user.email || user.id}`
      }]
    };

    if (body.tracking_number !== undefined) updates.tracking_number = body.tracking_number;
    if (body.carrier !== undefined) updates.carrier = body.carrier;
    if (body.exception_detail !== undefined) updates.exception_detail = body.exception_detail;

    // Sync legacy status field
    if (flowStatus === "shipped") updates.status = "shipped";
    if (flowStatus === "delivered") updates.status = "delivered";
    if (flowStatus === "production") updates.status = "production";
    if (flowStatus === "exception") { updates.status = "cancelled"; updates.fulfillment_state = "manual_review"; }

    await base44.asServiceRole.entities.CardOrder.update(order.id, updates);
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}