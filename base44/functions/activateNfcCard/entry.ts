import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { cardTapUrl } from '../../shared/profileUrls.ts';
import { cardOrgStrict, verifiedAssignment } from '../../shared/cardActivation.ts';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const { card_code } = await req.json();
    const code = String(card_code || '').trim().toUpperCase();
    if (!code) return Response.json({ error: 'Enter your activation code.' }, { status: 400 });
    const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
    const profile = profiles[0];
    if (!profile || profile.created_by_id !== user.id || (profile.organization_id && profile.organization_id !== 'baddietap')) return Response.json({ error: 'Create your profile before activating a product.' }, { status: 404 });
    const cards = await base44.asServiceRole.entities.NfcCard.filter({ card_code: code });
    const card = cards.length === 1 ? cards[0] : null;
    // A public code is never proof of ownership. Unclaimed products require the private PIN.
    if (!card || !cardOrgStrict(card) || !card.owner_id || card.owner_id !== user.id) return Response.json({ error: 'Use the private claim PIN to connect this BaddieLink.' }, { status: 403 });
    if (!card) return Response.json({ error: 'That activation code was not found.' }, { status: 404 });
    if (card.owner_id && card.owner_id !== user.id) return Response.json({ error: 'This product is already activated on another account.' }, { status: 403 });
    if (card.status !== 'pending' && card.status !== 'active') return Response.json({ error: 'This product cannot be activated.' }, { status: 400 });
    const sr = base44.asServiceRole;
    if (card.status === 'pending' && !(await verifiedAssignment(sr, card, user.id))) return Response.json({ error: 'Card assignment has not been verified.' }, { status: 403 });
    const change = await sr.entities.NfcCard.updateMany({ id: card.id, owner_id: user.id, status: card.status }, { $set: {
      owner_id: user.id, assigned_profile_id: profile.id, assigned_username: profile.username,
      status: 'active', claimed: true, claim_pin: null, pin_attempts: 0, pin_locked_until: null, activated_date: card.activated_date || new Date().toISOString()
    } });
    if (change?.updated !== 1) return Response.json({ error: 'Device changed. Refresh and try again.' }, { status: 409 });
    const updated = await sr.entities.NfcCard.get(card.id);
    if (updated.owner_id !== user.id || updated.status !== 'active') return Response.json({ error: 'Device changed. Refresh and try again.' }, { status: 409 });
    const { claim_pin, pin_attempts, pin_locked_until, ...safeCard } = updated;
    return Response.json({ card: safeCard, tap_url: cardTapUrl(updated.card_code) });
  } catch (error) {
    return Response.json({ error: error.message || 'Unable to activate product.' }, { status: 500 });
  }
}