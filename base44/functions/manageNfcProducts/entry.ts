import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { nextSequentialCodes, readCounter, setNextNumber } from '../../shared/nfcCodes.ts';
import { pinDigest } from '../../shared/claimPin.ts';
import { newActivationCode } from '../../shared/activationCode.ts';
import { cardTapUrl, freeCardUrl } from '../../shared/profileUrls.ts';
import { logFreeActivation } from '../../shared/freeCards.ts';
import { ORG_ID, logCardEvent } from '../../shared/cardActivation.ts';

const PRODUCT_TYPES = ['card', 'pvc_card', 'metal_card', 'keychain', 'sticker', 'wristband'];
const STATUS_ACTIONS = { active: 'enable', disabled: 'disable', lost: 'lost', replaced: 'replace' };
const MAX_BATCH = 1000;

// Admin-only management of physical BaddieLink products (cards, keychains,
// stickers, wristbands). Each product gets one sequential public ID and one
// permanent /t/ URL; the NFC chip and the QR both carry only that URL.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const sr = base44.asServiceRole;
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || '');

    if (action === 'create_batch') {
      const quantity = Math.min(Math.max(parseInt(body.quantity, 10) || 0, 1), MAX_BATCH);
      const productType = PRODUCT_TYPES.includes(body.product_type) ? body.product_type : 'card';
      const batchType = body.batch_type === 'free' ? 'free' : 'paid';
      const nickname = String(body.nickname || '').trim().slice(0, 80) || `${productType} batch`;
      const codes = await nextSequentialCodes(sr, quantity);

      // Paid inventory: unclaimed, owned by nobody, holding a one-time secret
      // shown once here and printed on separate packaging — never on the chip.
      // Free giveaway inventory carries no secret at all: its printed link is
      // the activation page, and it stays inactive until a code is used there.
      const products = [];
      for (const cardCode of codes) {
        if (batchType === 'free') {
          products.push({ card_code: cardCode, tap_url: freeCardUrl(cardCode), product_type: productType });
          continue;
        }
        const secret = newActivationCode();
        products.push({
          card_code: cardCode,
          tap_url: cardTapUrl(cardCode),
          claim_secret: secret,
          product_type: productType,
          _digest: await pinDigest(cardCode, secret),
        });
      }
      const records = products.map((p) => ({
        card_code: p.card_code,
        organization_id: ORG_ID,
        nickname,
        product_type: productType,
        batch_type: batchType,
        status: batchType === 'free' ? 'pending' : 'active',
        claimed: false,
        claim_pin: p._digest || null,
        assignment_source: 'none',
        registration_source: 'pre_issued',
        programming_state: 'url_ready',
        design: 'physical',
      }));
      for (let i = 0; i < records.length; i += 400) {
        await sr.entities.NfcCard.bulkCreate(records.slice(i, i + 400));
      }
      await logCardEvent(sr, {
        cardCode: codes[0],
        actorId: user.id,
        actorRole: 'admin',
        action: 'provision',
        outcome: 'success',
        detail: `batch:${records.length};product:${productType}`,
      });
      return Response.json({
        batch: {
          product_type: productType,
          batch_type: batchType,
          nickname,
          quantity: records.length,
          first_code: codes[0],
          last_code: codes[codes.length - 1],
        },
        products: products.map(({ _digest, ...rest }) => rest),
      });
    }

    // Admin-set counter for the next sequential product ID (BL10001 style).
    if (action === 'set_next_id') {
      const requested = parseInt(body.next_number, 10);
      if (!Number.isFinite(requested)) return Response.json({ error: 'Enter a whole number.' }, { status: 400 });
      const result = await setNextNumber(sr, requested, user.id);
      if (!result.ok) {
        return Response.json(
          { error: `The next ID can't be below ${result.minimum} — that is the highest ID already issued.` },
          { status: 400 }
        );
      }
      await logCardEvent(sr, { actorId: user.id, actorRole: 'admin', action: 'setNextId', outcome: 'success', detail: `next_id:${result.next_number}` });
      return Response.json({ ok: true, next_number: result.next_number, minimum: result.minimum });
    }

    // One-off migration: renumber any product still holding a low BL0… ID.
    // Only unclaimed, unassigned inventory is moved — a product already out in
    // the world keeps the ID its chip and QR were encoded with.
    if (action === 'migrate_low_ids') {
      const low = await sr.entities.NfcCard.filter({ card_code: { $regex: '^BL0\\d{4,}$' } }, { limit: 500 });
      const rows = low.items || [];
      const movable = rows.filter((c) => !c.claimed && !c.owner_id);
      const skipped = rows
        .filter((c) => c.claimed || c.owner_id)
        .map((c) => ({ card_code: c.card_code, reason: 'already claimed or assigned' }));
      if (movable.length) {
        const codes = await nextSequentialCodes(sr, movable.length);
        const migrated = [];
        for (let i = 0; i < movable.length; i++) {
          const card = movable[i];
          const nextCode = codes[i];
          const secret = newActivationCode();
          await sr.entities.NfcCard.update(card.id, {
            card_code: nextCode,
            claim_pin: await pinDigest(nextCode, secret),
          });
          await logCardEvent(sr, { card: { ...card, card_code: nextCode }, actorId: user.id, actorRole: 'admin', action: 'reissuePin', outcome: 'success', detail: `renumber:${card.card_code}->${nextCode}` });
          migrated.push({ from: card.card_code, to: nextCode, tap_url: cardTapUrl(nextCode), claim_secret: secret });
        }
        return Response.json({ migrated, skipped, next_number: await readCounter(sr) });
      }
      return Response.json({ migrated: [], skipped, next_number: await readCounter(sr) });
    }

    const code = String(body.card_code || '').trim().toUpperCase();
    if (!code) return Response.json({ error: 'Product is required.' }, { status: 400 });
    const cards = await sr.entities.NfcCard.filter({ card_code: code });
    const card = cards[0];
    if (!card) return Response.json({ error: 'Product not found.' }, { status: 404 });

    if (action === 'set_status') {
      const status = String(body.status || '');
      if (!STATUS_ACTIONS[status]) return Response.json({ error: 'Unsupported status.' }, { status: 400 });
      await sr.entities.NfcCard.update(card.id, {
        status,
        ...(status === 'disabled' ? { deactivated_date: new Date().toISOString() } : {}),
      });
      await logCardEvent(sr, { card, actorId: user.id, actorRole: 'admin', action: STATUS_ACTIONS[status], outcome: 'success', detail: `status:${status}` });
      return Response.json({ ok: true, card_code: code, status });
    }

    if (action === 'reassign') {
      if (card.batch_type === 'free') return Response.json({ error: 'Use the free card reassign action for a giveaway card.' }, { status: 400 });
      const email = String(body.email || '').trim().toLowerCase();
      if (!email) return Response.json({ error: 'Enter the customer email.' }, { status: 400 });
      const users = await sr.entities.User.filter({ email });
      const target = users[0];
      if (!target) return Response.json({ error: 'No BaddieLink account uses that email. Ask them to create an account first.' }, { status: 404 });
      await sr.entities.NfcCard.update(card.id, {
        owner_id: target.id,
        status: 'pending',
        claimed: false,
        claim_pin: null,
        assignment_source: 'admin_account',
        assigned_at: new Date().toISOString(),
        assigned_profile_id: null,
        assigned_username: null,
        activated_date: null,
      });
      await logCardEvent(sr, { card, actorId: user.id, actorRole: 'admin', action: 'adminAssign', outcome: 'success', detail: `reassigned:${card.owner_id ? 'from_existing_owner' : 'from_inventory'}` });
      return Response.json({ ok: true, card_code: code, owner_email: target.email, status: 'pending' });
    }

    // An unclaimed giveaway card can be turned into a paid product, so a card
    // handed over with its slip behaves like a sold card. Claimed cards are
    // never touched: their member keeps the card they activated.
    if (action === 'convert_to_paid') {
      if (card.batch_type !== 'free') return Response.json({ error: 'That card is already a paid card.' }, { status: 400 });
      if (card.claimed || card.owner_id || card.activated_email || card.activated_date) {
        return Response.json({ error: 'That card is claimed. Only an unclaimed giveaway card can be converted.' }, { status: 409 });
      }
      const secret = newActivationCode();
      await sr.entities.NfcCard.update(card.id, {
        batch_type: 'paid',
        status: 'active',
        claimed: false,
        claim_pin: await pinDigest(code, secret),
        assignment_source: 'none',
        activated_email: null,
        activated_ip: null,
        free_code_digest: null,
        free_code_email: null,
        free_code_expires_at: null,
        free_code_attempts: 0,
        free_code_locked_until: null,
        free_code_sent_at: null,
        pin_attempts: 0,
        pin_locked_until: null,
      });
      await logCardEvent(sr, { card, actorId: user.id, actorRole: 'admin', action: 'provision', outcome: 'success', detail: 'convert:free->paid' });
      return Response.json({ ok: true, card_code: code, batch_type: 'paid', status: 'active', tap_url: cardTapUrl(code) });
    }

    // A free card is bound to its member permanently; only an admin moves it,
    // and the move is written to both audit trails.
    if (action === 'reassign_free_card') {
      if (card.batch_type !== 'free') return Response.json({ error: 'That product is not a free card.' }, { status: 400 });
      const email = String(body.email || '').trim().toLowerCase();
      if (!email) return Response.json({ error: 'Enter the member email.' }, { status: 400 });
      const target = (await sr.entities.User.filter({ email }))[0];
      if (!target) return Response.json({ error: 'No BaddieLink account uses that email.' }, { status: 404 });
      const profiles = await sr.entities.BaddieProfile.filter({ created_by_id: target.id });
      const profile = profiles.find((p) => !p.organization_id || p.organization_id === ORG_ID) || profiles[0] || null;
      const now = new Date().toISOString();
      await sr.entities.NfcCard.update(card.id, {
        owner_id: target.id,
        status: 'active',
        claimed: true,
        claim_pin: null,
        assignment_source: 'admin_account',
        assigned_at: now,
        assigned_profile_id: profile?.id || '',
        assigned_username: profile?.username || '',
        activated_date: card.activated_date || now,
        activated_email: email,
        free_code_digest: null,
        free_code_email: null,
        free_code_expires_at: null,
        free_code_attempts: 0,
        free_code_locked_until: null,
      });
      await logCardEvent(sr, { card, actorId: user.id, actorRole: 'admin', action: 'reassign', outcome: 'success', detail: `free_card_to:${target.id}` });
      await logFreeActivation(sr, { card, email, result: 'admin_reassign', detail: `admin:${user.id}` });
      return Response.json({ ok: true, card_code: code, owner_email: target.email, username: profile?.username || '' });
    }

    if (action === 'unassign') {
      if (card.batch_type === 'free') return Response.json({ error: 'Free cards are reassigned to a member, not re-issued with a PIN.' }, { status: 400 });
      const secret = newActivationCode();
      await sr.entities.NfcCard.update(card.id, {
        owner_id: null,
        status: 'active',
        claimed: false,
        claim_pin: await pinDigest(code, secret),
        assignment_source: 'none',
        assigned_at: null,
        assigned_profile_id: null,
        assigned_username: null,
        activated_date: null,
        pin_attempts: 0,
        pin_locked_until: null,
      });
      await logCardEvent(sr, { card, actorId: user.id, actorRole: 'admin', action: 'detach', outcome: 'success', detail: 'returned_to_inventory' });
      return Response.json({ ok: true, card_code: code, claim_secret: secret });
    }

    // Permanent removal from the registry. The audit row is written first so the
    // card code, its owner and its state survive the record being deleted.
    if (action === 'delete_card') {
      if (body.confirm !== true) return Response.json({ error: 'Confirmation required: pass confirm: true to delete a card' }, { status: 400 });
      await logCardEvent(sr, {
        card,
        actorId: user.id,
        actorRole: 'admin',
        action: 'delete',
        outcome: 'success',
        detail: `deleted;owner:${card.owner_id || 'none'};status:${card.status};batch:${card.batch_type || 'paid'}`,
      });
      await sr.entities.NfcCard.delete(card.id);
      return Response.json({ ok: true, card_code: code, deleted: true });
    }

    return Response.json({ error: 'Unsupported action.' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message || 'Unable to update products.' }, { status: 500 });
  }
}