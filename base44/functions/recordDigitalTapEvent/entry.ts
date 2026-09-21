import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

const EVENTS = {
  qr_open: { source: 'qr', referrer: 'digital_tap_qr_open' },
  qr_share: { source: 'qr', referrer: 'digital_tap_qr_share' },
  phone_tap_attempt: { source: 'nfc', referrer: 'digital_tap_activation' }
};

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await req.json();
    const event = EVENTS[body.event];
    if (!event || !body.card_id) return Response.json({ error: 'Invalid event' }, { status: 400 });
    const card = await base44.entities.NfcCard.get(body.card_id);
    if (!card || card.owner_id !== user.id || card.design !== 'digital-phone') return Response.json({ error: 'Forbidden' }, { status: 403 });
    await base44.asServiceRole.entities.CardTap.create({
      card_id: card.id, profile_id: card.assigned_profile_id || '', owner_id: user.id,
      source: event.source, referrer: event.referrer
    });
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}