import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import Stripe from 'npm:stripe@14.25.0';
import { secrets } from 'base44:runtime';
import { verifyDigitalTapAccess, digitalCardCode } from '../../shared/digitalTap.ts';
import { cardTapUrl } from '../../shared/profileUrls.ts';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
    const profile = profiles[0];
    if (!profile) return Response.json({ error: 'Profile not found' }, { status: 404 });

    const key = secrets.get('STRIPE_SECRET_KEY');
    if (!key?.startsWith('sk_test_')) return Response.json({ error: 'Stripe Test Mode setup required' }, { status: 503 });
    const stripe = new Stripe(key);
    const access = await verifyDigitalTapAccess(stripe, profile.stripe_subscription_id);
    if (!access.eligible) return Response.json(access);

    const existing = await base44.asServiceRole.entities.NfcCard.filter({ owner_id: user.id, design: 'digital-phone' });
    let card = existing[0];
    if (!card) {
      card = await base44.asServiceRole.entities.NfcCard.create({
        card_code: digitalCardCode(user.id),
        owner_id: user.id,
        assigned_profile_id: profile.id,
        assigned_username: profile.username,
        nickname: 'Digital Tap',
        status: 'active',
        activated_date: new Date().toISOString(),
        design: 'digital-phone'
      });
    } else if (card.status !== 'active' || card.assigned_username !== profile.username) {
      card = await base44.asServiceRole.entities.NfcCard.update(card.id, {
        status: 'active', assigned_profile_id: profile.id, assigned_username: profile.username
      });
    }

    return Response.json({ eligible: true, plan: access.plan, card_id: card.id, card_code: card.card_code, tap_url: cardTapUrl(card.card_code) });
  } catch (error) {
    console.error('Digital Tap setup failed', { message: error.message });
    return Response.json({ error: 'Unable to set up Digital Tap' }, { status: 500 });
  }
}