import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import Stripe from 'npm:stripe@14.25.0';
import { secrets } from 'base44:runtime';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const key = secrets.get('STRIPE_SECRET_KEY');
    if (!key || !key.startsWith('sk_test_')) return Response.json({ error: 'Stripe Test Mode is not configured' }, { status: 503 });
    const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
    const customerId = profiles[0]?.stripe_customer_id;
    if (!customerId) return Response.json({ error: 'No billing account found' }, { status: 404 });
    const body = await req.json();
    const origin = typeof body?.origin === 'string' && /^https?:\/\//.test(body.origin) ? body.origin : new URL(req.url).origin;
    const stripe = new Stripe(key);
    const session = await stripe.billingPortal.sessions.create({ customer: customerId, return_url: `${origin}/dashboard?billing=returned` });
    return Response.json({ url: session.url });
  } catch (error) {
    console.error('Customer portal error', { message: error.message });
    return Response.json({ error: 'Unable to open billing portal' }, { status: 500 });
  }
}