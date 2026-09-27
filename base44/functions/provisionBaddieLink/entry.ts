import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { newCode, newPin, pinDigest, safeCard } from '../../shared/claimPin.ts';
import { cardTapUrl } from '../../shared/profileUrls.ts';
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const body = await req.json();
    const nickname = String(body.nickname || 'BaddieLink').slice(0, 80);
    const orderId = String(body.order_id || '');
    let order = null;
    if (orderId) {
      order = await base44.asServiceRole.entities.CardOrder.get(orderId).catch(() => null);
      if (!order || order.payment_status !== 'paid') return Response.json({ error: 'Paid order required.' }, { status: 400 });
      if (order.card_code && (await base44.asServiceRole.entities.NfcCard.filter({ card_code: order.card_code }))[0]) return Response.json({ error: 'This order already has a provisioned product.' }, { status: 409 });
    }
    let code = order?.card_code || null;
    if (!code) for (let i = 0; i < 5; i++) { const candidate = newCode(); if (!(await base44.asServiceRole.entities.NfcCard.filter({ card_code: candidate }))[0]) { code = candidate; break; } }
    if (!code) return Response.json({ error: 'Try again.' }, { status: 503 });
    const pin = newPin();
    const card = await base44.asServiceRole.entities.NfcCard.create({ card_code: code, claim_pin: await pinDigest(code, pin), claimed: false, nickname, status: 'active', source_order_id: orderId || undefined, design: order?.card_design || 'physical' });
    const tap_url = cardTapUrl(code);
    if (order && !order.card_code) await base44.asServiceRole.entities.CardOrder.update(order.id, { card_code: code, nfc_url: tap_url, status: 'nfc_url' });
    // Show PIN only once to admin; print it separately on packaging, never on the NFC URL or QR.
    return Response.json({ card: safeCard(card), tap_url, pin });
  } catch (error) { return Response.json({ error: 'Unable to provision.' }, { status: 500 }); }
}