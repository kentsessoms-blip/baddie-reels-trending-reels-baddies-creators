import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import Stripe from 'npm:stripe@14.25.0';
import { secrets } from 'base44:runtime';
import { submitOrder, genCardCode, getTierModelId } from '../../shared/fulfillmentProvider.ts';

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
        const order_number = 'BC-' + Date.now().toString(36).toUpperCase();
        let nfc_url = '';
        let card_code = '';

        if (md.card_type !== 'qr') {
          // NFC card: assign a permanent unique redirect code + NfcCard record.
          // The physical chip encodes baddie.cards/t/{code} — never the customer's socials.
          card_code = genCardCode('BAD', 5);
          const existing = await base44.asServiceRole.entities.NfcCard.filter({ card_code });
          if (existing.length) card_code = genCardCode('BAD', 5);
          await base44.asServiceRole.entities.NfcCard.create({
            card_code,
            owner_id: md.user_id || '',
            assigned_profile_id: md.profile_id || '',
            assigned_username: md.handle || '',
            status: 'pending',
            design: md.template || '',
            source_order_id: order_number,
          });
          nfc_url = `${md.origin || ''}/t/${card_code}`;
        } else {
          nfc_url = `${md.origin || ''}/u/${md.handle || ''}`;
        }

        // Pull the saved design data and proof approval to send to the factory.
        let design_data = '';
        let approved_version = '';
        let approved_at = '';
        let production_assets_front = '';
        let production_assets_back = '';
        let supplier_model_id = '';
        let approval_status = '';
        if (md.design_id) {
          try {
            const design = await base44.asServiceRole.entities.CardDesign.get(md.design_id);
            design_data = design?.design_data || '';
            approved_version = design?.approved_version || '';
            approved_at = design?.approved_at || '';
            production_assets_front = design?.production_assets_front || '';
            production_assets_back = design?.production_assets_back || '';
            supplier_model_id = design?.supplier_model_id || '';
            approval_status = design?.approval_status || '';
          } catch (e) {}
        }

        // Submit the manufacturing order to the (swappable) fulfillment provider.
        let provider_order_id = '';
        let fulfillment_status = 'received';
        try {
          const result = await submitOrder({
            order_number,
            customer_name: md.customer_name || '',
            email: s.customer_email || md.email || '',
            shipping_name: md.shipping_name || '',
            shipping_address: md.shipping_address || '',
            card_type: md.card_type || 'nfc',
            tier: md.tier || '',
            template: md.template || '',
            design_data,
            nfc_url,
            quantity: 1,
          });
          provider_order_id = result.provider_order_id;
          fulfillment_status = result.status;
        } catch (e) {
          fulfillment_status = 'fulfillment_failed';
        }

        await base44.asServiceRole.entities.CardOrder.create({
          order_number,
          customer_name: md.customer_name || '',
          handle: md.handle || '',
          email: s.customer_email || md.email || '',
          user_id: md.user_id || '',
          profile_id: md.profile_id || '',
          card_design: md.template || md.card_design || 'midnight-baddie',
          tier: md.tier || 'classic-nfc',
          card_type: md.card_type || 'nfc',
          design_id: md.design_id || '',
          photo_url: md.photo_url || undefined,
          status: 'received',
          nfc_url,
          amount: (s.amount_total || 0) / 100,
          is_pro: md.is_pro === 'true',
          stripe_session_id: s.id,
          shipping_name: md.shipping_name || '',
          shipping_address: md.shipping_address || '',
          fulfillment_order_id: provider_order_id,
          fulfillment_status,
          fulfillment_state: approval_status === 'approved' ? 'paid' : 'manual_review',
          printags_model_id: supplier_model_id || getTierModelId(md.tier || ''),
          approval_status,
          approved_version,
          approved_at,
          production_assets_front,
          production_assets_back,
        });

        // If Pro was added in the same checkout, activate the subscription on the profile.
        if (md.is_pro === 'true') {
          const profiles = await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: md.user_id });
          if (profiles[0]) {
            await base44.asServiceRole.entities.BaddieProfile.update(profiles[0].id, {
              is_pro: true,
              stripe_customer_id: s.customer || undefined,
              stripe_subscription_id: s.subscription || undefined,
            });
          }
        }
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