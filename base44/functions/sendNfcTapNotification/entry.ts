import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

export default async function(req: Request): Promise<Response> {
  try {
    const { card_tap_id } = await req.json();
    if (!card_tap_id || typeof card_tap_id !== 'string') {
      return Response.json({ error: 'A card tap ID is required.' }, { status: 400 });
    }
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(card_tap_id)) {
      return Response.json({ error: 'Invalid card tap ID.' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);
    const cardTaps = await base44.asServiceRole.entities.CardTap.filter({ id: card_tap_id });
    const cardTap = cardTaps[0];
    if (!cardTap?.owner_id) {
      return Response.json({ error: 'Card tap not found.' }, { status: 404 });
    }

    const owners = await base44.asServiceRole.entities.User.filter({ id: cardTap.owner_id });
    const owner = owners[0];
    if (!owner?.email) {
      return Response.json({ error: 'Card owner email not found.' }, { status: 404 });
    }

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: owner.email,
      subject: 'Your BaddieTap NFC card was tapped',
      text: `Your NFC card was just tapped, so your BaddieTap profile is active.\n\nTap time: ${new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}`
    });

    return Response.json({ notified: true });
  } catch (error) {
    return Response.json({ error: error.message || 'Unable to send NFC tap notification.' }, { status: 500 });
  }
}