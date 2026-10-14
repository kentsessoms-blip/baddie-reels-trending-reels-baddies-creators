import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { newPin, pinDigest, safeCard } from '../../shared/claimPin.ts';
import { nextSequentialCodes } from '../../shared/nfcCodes.ts';
import { cardTapUrl } from '../../shared/profileUrls.ts';
import { ORG_ID, logCardEvent } from '../../shared/cardActivation.ts';

const PRODUCT_TYPES = ['card', 'pvc_card', 'metal_card', 'keychain', 'sticker', 'wristband'];

// Admin/operator provisioning of a unique permanent card redirect.
// - Paid order with a buyer account, or an existing account email: the card is
//   pre-assigned to that buyer, who activates by signing in and choosing their
//   username. No activation secret is issued.
// - Otherwise: unassigned inventory with a separate one-time secret.
// Never contacts a supplier, submits, charges or fulfils an order.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const sr = base44.asServiceRole;
    const body = await req.json();
    const nickname = String(body.nickname || 'BaddieLink').slice(0, 80);
    const productType = PRODUCT_TYPES.includes(body.product_type) ? body.product_type : 'card';
    const orderId = String(body.order_id || '').trim();
    const email = String(body.assign_to_email || '').trim().toLowerCase();
    if (orderId && email) return Response.json({ error: 'Choose either a paid order or a buyer account, not both.' }, { status: 400 });

    let order = null;
    let buyer = null;
    let assignmentSource = 'none';
    if (orderId) {
      order = await sr.entities.CardOrder.get(orderId).catch(() => null);
      if (!order || order.payment_status !== 'paid') return Response.json({ error: 'Paid order required.' }, { status: 400 });
      if (order.card_code && (await sr.entities.NfcCard.filter({ card_code: order.card_code }))[0]) return Response.json({ error: 'This order already has a provisioned product.' }, { status: 409 });
      if (order.user_id) { buyer = { id: order.user_id, email: order.email || '' }; assignmentSource = 'verified_order'; }
    } else if (email) {
      const users = await sr.entities.User.filter({ email });
      if (!users[0]) return Response.json({ error: 'No BaddieLink account uses that email. The buyer needs to create an account first.' }, { status: 404 });
      buyer = { id: users[0].id, email: users[0].email };
      assignmentSource = 'admin_account';
    }

    // Sequential public IDs (BL000001…) so every physical product has one
    // permanent, human-readable ID and URL. An order that already holds a code
    // keeps it.
    let code = order?.card_code || null;
    if (!code) code = (await nextSequentialCodes(sr, 1))[0];

    const pin = buyer ? null : newPin();
    const card = await sr.entities.NfcCard.create({
      card_code: code,
      organization_id: ORG_ID,
      nickname,
      product_type: productType,
      status: buyer ? 'pending' : 'active',
      owner_id: buyer?.id,
      claimed: false,
      claim_pin: pin ? await pinDigest(code, pin) : undefined,
      assignment_source: assignmentSource,
      assigned_at: buyer ? new Date().toISOString() : undefined,
      registration_source: 'pre_issued',
      programming_state: 'url_ready',
      source_order_id: orderId || undefined,
      design: order?.card_design || 'physical',
    });
    const tap_url = cardTapUrl(code);
    // Keep the order's encoding URL identical to the canonical card redirect.
    if (order) await sr.entities.CardOrder.update(order.id, { card_code: code, nfc_url: tap_url, ...(order.card_code ? {} : { status: 'nfc_url' }) });
    await logCardEvent(sr, { card, actorId: user.id, actorRole: 'admin', action: 'provision', outcome: 'success', detail: `assignment:${assignmentSource};product:${productType}` });
    // The secret (unassigned inventory only) is shown once; print it separately, never on the NFC URL or QR.
    return Response.json({ card: safeCard(card), tap_url, pin, assigned_to: buyer ? buyer.email : null, assignment_source: assignmentSource });
  } catch (error) { return Response.json({ error: 'Unable to provision.' }, { status: 500 }); }
}