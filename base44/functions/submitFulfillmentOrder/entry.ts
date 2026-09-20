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
    if (!body.order_number) return Response.json({ error: 'order_number required' }, { status: 400 });

    const result = await submitOrder(body);

    if (body.card_order_id) {
      await base44.asServiceRole.entities.CardOrder.update(body.card_order_id, {
        fulfillment_order_id: result.provider_order_id,
        fulfillment_status: result.status,
      });
    }

    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}