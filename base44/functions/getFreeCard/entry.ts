import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { cardOrgOk } from '../../shared/cardActivation.ts';
import { isFreeCard } from '../../shared/freeCards.ts';

// Public: what the /d/<code> activation page should show for a free card.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const code = String(body.code || '').trim().toUpperCase();
    if (!code) return Response.json({ error: 'not_found' }, { status: 400 });

    const rows = await base44.asServiceRole.entities.NfcCard.filter({ card_code: code });
    const card = rows.length === 1 ? rows[0] : null;
    if (!card || !cardOrgOk(card) || !isFreeCard(card)) return Response.json({ error: 'not_found' }, { status: 404 });
    if (card.owner_id || card.claimed) return Response.json({ claimed: true, card_code: card.card_code });
    if (!['pending', 'active'].includes(card.status)) return Response.json({ error: 'inactive' }, { status: 409 });

    return Response.json({ card_code: card.card_code, free: true });
  } catch (error) {
    console.error('getFreeCard failed', error?.message || error);
    return Response.json({ error: 'not_found' }, { status: 500 });
  }
}