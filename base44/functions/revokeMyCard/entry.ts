import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { getOrCreateMemberIdentity } from '../../shared/memberIdentity.ts';
import { logCardEvent, cardOrgStrict } from '../../shared/cardActivation.ts';

// Owner-initiated lost-card retire: marks the physical card `lost` and clears
// it as the primary. The canonical member number / digital QR identity is
// preserved (it lives on MemberIdentity, not the card), so the member can
// claim a replacement card later without losing their number. No self-service
// transfer to another account is possible.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Sign in to manage your card.' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const card_id = String(body?.card_id || '').trim();
    if (!card_id) return Response.json({ error: 'Select a card.' }, { status: 400 });

    const sr = base44.asServiceRole;
    const card = await sr.entities.NfcCard.get(card_id).catch(() => null);
    if (!card || card.owner_id !== user.id) return Response.json({ error: 'Card not found.' }, { status: 404 });
    if (!cardOrgStrict(card)) return Response.json({ error: 'This card cannot be modified.' }, { status: 403 });
    if (card.status === 'lost' || card.status === 'replaced') return Response.json({ error: 'This card is already retired.' }, { status: 409 });

    const updated = await sr.entities.NfcCard.update(card.id, {
      status: 'lost',
      deactivated_date: new Date().toISOString(),
    });

    const identity = await getOrCreateMemberIdentity(sr, user.id, '');
    if (identity.primary_card_id === card.id) {
      await sr.entities.MemberIdentity.update(identity.id, { primary_card_id: '' });
    }

    await logCardEvent(sr, { card: updated, actorId: user.id, action: 'revoke_lost', outcome: 'success', detail: 'owner-initiated' });
    return Response.json({ ok: true, card_id: card.id, status: 'lost' });
  } catch (error) {
    return Response.json({ error: 'Unable to retire this card.' }, { status: 500 });
  }
}