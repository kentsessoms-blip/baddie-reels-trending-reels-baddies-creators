import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import Stripe from 'npm:stripe@14.25.0';
import { secrets } from 'base44:runtime';

export default async function(req: Request): Promise<Response> {
  try {
    const sig = req.headers.get('stripe-signature');
    const raw = await req.text();
    const key = secrets.get('STRIPE_SECRET_KEY');
    const whSecret = secrets.get('STRIPE_WEBHOOK_SECRET');
    if (!key || !whSecret) return Response.json({ error: 'not configured' }, { status: 500 });

    const stripe = new Stripe(key);
    const event = await stripe.webhooks.constructEventAsync(raw, sig, whSecret);
    const base44 = createClientFromRequest(req);

    if (event.type === 'checkout.session.completed') {
      const s = event.data.object;
      const md = s.metadata || {};

      if (md.type === 'card_order') {
        await base44.asServiceRole.entities.CardOrder.create({
          order_number: 'BC-' + Date.now().toString(36).toUpperCase(),
          customer_name: md.customer_name || '',
          handle: md.handle || '',
          email: s.customer_email || md.email || '',
          user_id: md.user_id || '',
          profile_id: md.profile_id || '',
          card_design: md.card_design || 'classic-black',
          photo_url: md.photo_url || undefined,
          status: 'new_order',
          nfc_url: md.nfc_url || '',
          amount: (s.amount_total || 3500) / 100,
          is_pro: md.is_pro === 'true',
          stripe_session_id: s.id,
        });
      } else if (md.type === 'pro_subscription') {
        const profiles = await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: md.user_id });
        if (profiles[0]) {
          await base44.asServiceRole.entities.BaddieProfile.update(profiles[0].id, {
            is_pro: true,
            stripe_customer_id: s.customer || undefined,
            stripe_subscription_id: s.subscription || undefined,
          });
        }
      }
    }

    return Response.json({ received: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }
}