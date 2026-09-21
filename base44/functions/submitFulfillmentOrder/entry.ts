import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { submitOrder } from '../../shared/fulfillmentProvider.ts';

// Admin-only manual (re)submission of an order to the fulfillment provider.
// The Stripe webhook imports submitOrder directly from the shared module;
// this function exists for manual re-submits from the admin dashboard.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json();
    if (!body.card_order_id) return Response.json({ error: 'card_order_id required' }, { status: 400 });
    const order = await base44.asServiceRole.entities.CardOrder.get(body.card_order_id);
    if (!order) return Response.json({ error: 'order not found' }, { status: 404 });
    const design = await base44.asServiceRole.entities.CardDesign.get(order.design_id);
    const shippingValid = !!(order.shipping_name && order.shipping_address_line1 && order.shipping_city && order.shipping_postcode && order.shipping_country_code);
    const approvalValid = !!(design && design.approval_status === 'approved' && design.approved_version === order.approved_version);
    if (order.payment_status !== 'paid' || !approvalValid || !shippingValid || !order.card_code || !order.nfc_url) return Response.json({ error: 'fulfillment gates not satisfied' }, { status: 409 });
    if (order.fulfillment_order_id || order.fulfillment_state === 'submitted') return Response.json({ provider_order_id: order.fulfillment_order_id, status: order.fulfillment_status || 'submitted', idempotent: true });
    const attempts = Number(order.fulfillment_attempts || 0) + 1;
    await base44.asServiceRole.entities.CardOrder.update(order.id, { fulfillment_attempts: attempts, fulfillment_state: 'fulfillment_pending' });
    const result = await submitOrder({ order_number: order.order_number, customer_name: order.customer_name, email: order.email, shipping_name: order.shipping_name, shipping_phone: order.shipping_phone, shipping_address_line1: order.shipping_address_line1, shipping_address_line2: order.shipping_address_line2, shipping_city: order.shipping_city, shipping_postcode: order.shipping_postcode, shipping_country_code: order.shipping_country_code, card_type: order.card_type, tier: order.tier, template: order.card_design, design_data: design.design_data, approved_version: order.approved_version, nfc_url: order.nfc_url, card_code: order.card_code, quantity: 1, environment: 'sandbox' });
    await base44.asServiceRole.entities.CardOrder.update(order.id, { fulfillment_order_id: result.provider_order_id, fulfillment_status: result.status, fulfillment_state: 'submitted' });
    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}