import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { cardTapUrl } from '../../shared/profileUrls.ts';
import { cardOrgStrict } from '../../shared/cardActivation.ts';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const { card_id } = await req.json();
    if (!card_id) return Response.json({ error: 'Card is required.' }, { status: 400 });
    const card = await base44.entities.NfcCard.get(card_id);
    if (!card || card.owner_id !== user.id) return Response.json({ error: 'Card not found.' }, { status: 404 });
    if (!cardOrgStrict(card)) return Response.json({ error: 'This card cannot be modified.' }, { status: 403 });
    if (!['active','disabled'].includes(card.status)) return Response.json({ error: 'Only active or paused devices can be relinked.' }, { status: 409 });
    const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
    const profile = profiles[0];
    if (!profile || profile.created_by_id !== user.id || (profile.organization_id && profile.organization_id !== 'baddietap')) return Response.json({ error: 'Profile not found.' }, { status: 404 });
    const updated = await base44.asServiceRole.entities.NfcCard.update(card.id, {
      assigned_profile_id: profile.id, assigned_username: profile.username
    });
    const { claim_pin, pin_attempts, pin_locked_until, ...safeCard } = updated;
    return Response.json({ card: safeCard, tap_url: cardTapUrl(updated.card_code) });
  } catch (error) {
    return Response.json({ error: error.message || 'Unable to update destination.' }, { status: 500 });
  }
}