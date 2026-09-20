import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { secrets } from 'base44:runtime';
import { mapProviderStatus } from '../../shared/fulfillmentProvider.ts';

// Webhook the fulfillment provider calls to push order status + tracking back.
// Authenticated by a shared secret passed as ?secret=... matching FULFILLMENT_WEBHOOK_SECRET.
export default async function(req: Request): Promise<Response> {
  try {
    const expected = secrets.get('FULFILLMENT_WEBHOOK_SECRET');
    if (!expected) return Response.json({ error: 'webhook not configured' }, { status: 500 });
    const url = new URL(req.url);
    const secret = url.searchParams.get('secret') || '';
    if (secret !== expected) return Response.json({ error: 'unauthorized' }, { status: 401 });

    const body = await req.json();
    const orderNumber = body.order_number || body.orderNumber;
    if (!orderNumber) return Response.json({ error: 'order_number required' }, { status: 400 });

    const base44 = createClientFromRequest(req);
    const orders = await base44.asServiceRole.entities.CardOrder.filter({ order_number: orderNumber });
    const order = orders[0];
    if (!order) return Response.json({ error: 'order not found' }, { status: 404 });

    const patch = {};
    if (body.status) {
      patch.fulfillment_status = body.status;
      patch.status = mapProviderStatus(body.status);
    }
    if (body.tracking_number) patch.tracking_number = body.tracking_number;

    await base44.asServiceRole.entities.CardOrder.update(order.id, patch);
    return Response.json({ received: true, status: patch.status || order.status });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}