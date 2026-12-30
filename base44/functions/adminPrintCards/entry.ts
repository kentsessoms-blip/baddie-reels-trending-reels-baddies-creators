import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { cardTapUrl, freeCardUrl } from '../../shared/profileUrls.ts';
import { qrPngDataUrl } from '../../shared/nfcQr.ts';
import { pinDigest } from '../../shared/claimPin.ts';
import { newActivationCode, normalizeActivationCode } from '../../shared/activationCode.ts';
import { nextSequentialCodes } from '../../shared/nfcCodes.ts';
import { ORG_ID, logCardEvent } from '../../shared/cardActivation.ts';

// Admin-only print data. A single card — made on the spot for someone new, or
// found by an existing member's number — or a whole batch, with that product's real
// QR — the QR always encodes the card's own /t/ tap URL, never a profile link —
// plus the stable member number. The admin console renders the CR80 PDF and the
// CSV from this response.

const MAX_CARDS = 500;

// "For someone new": one brand-new card made on the spot for a person who has no
// account and therefore no member number. It is provisioned exactly like a
// one-card batch — its own sequential ID, its own QR and, for a paid card, its
// own one-time activation secret — so nothing about a printed card is special.
async function createSingleCard(sr: any, body: any, actorId: string) {
  const batchType = body.batch_type === 'free' ? 'free' : 'paid';
  const recipientName = String(body.recipient_name || '').trim().slice(0, 80);
  const [code] = await nextSequentialCodes(sr, 1);
  let secret = batchType === 'paid' ? newActivationCode() : '';
  // The public card ID and the private activation code are generated apart and
  // must never come out equal, or the slip would read as a single credential.
  if (secret && normalizeActivationCode(secret) === normalizeActivationCode(code)) secret = newActivationCode();
  const card = await sr.entities.NfcCard.create({
    card_code: code,
    organization_id: ORG_ID,
    nickname: recipientName || 'Single card',
    product_type: 'card',
    batch_type: batchType,
    status: batchType === 'free' ? 'pending' : 'active',
    claimed: false,
    claim_pin: secret ? await pinDigest(code, secret) : null,
    assignment_source: 'none',
    registration_source: 'pre_issued',
    programming_state: 'url_ready',
    design: 'physical',
    recipient_email: String(body.recipient_email || '').trim().toLowerCase(),
    recipient_phone: String(body.recipient_phone || '').trim(),
  });
  await logCardEvent(sr, { card, actorId, actorRole: 'admin', action: 'provision', outcome: 'success', detail: 'single:new' });
  return card;
}

function asArray(res: any): any[] {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.items)) return res.items;
  return [];
}

async function loadCards(base44: any, body: any) {
  const service = base44.asServiceRole.entities;
  const limit = Math.min(Math.max(Number(body.limit) || MAX_CARDS, 1), MAX_CARDS);

  if (Array.isArray(body.card_codes) && body.card_codes.length) {
    const codes = body.card_codes.map((c: any) => String(c || '').trim().toUpperCase()).filter(Boolean).slice(0, limit);
    return asArray(await service.NfcCard.filter({ card_code: { $in: codes } }, { limit }));
  }

  const memberNumber = String(body.member_number || '').trim();
  if (memberNumber) {
    const identity = asArray(await service.MemberIdentity.filter({ member_number: memberNumber }, '-created_date', 1))[0];
    if (!identity) return [];
    if (identity.primary_card_id) {
      const card = await service.NfcCard.get(identity.primary_card_id).catch((e: any) => (e?.status === 404 ? null : Promise.reject(e)));
      if (card) return [card];
    }
    return asArray(await service.NfcCard.filter({ owner_id: identity.user_id }, '-created_date', limit));
  }

  const query: any = {};
  if (body.status) query.status = String(body.status);
  if (body.batch_type) query.batch_type = String(body.batch_type);
  const rows = asArray(await service.NfcCard.filter(query, { sort: '-created_date', limit }));
  const needle = String(body.query || '').trim().toLowerCase();
  if (!needle) return rows;
  return rows.filter((card: any) =>
    [card.card_code, card.assigned_username, card.nickname].filter(Boolean).join(' ').toLowerCase().includes(needle)
  );
}

export default async function (req: Request): Promise<Response> {
  try {
    const body = await req.json().catch(() => ({}));
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
    if (!user || user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const sr = base44.asServiceRole;
    const created = body.create_new === true ? await createSingleCard(sr, body, user.id) : null;
    const cards = created ? [created] : await loadCards(base44, body);
    if (!cards.length) return Response.json({ error: 'No cards matched that selection.' }, { status: 404 });

    const recipientEmail = String(body.recipient_email || '').trim().toLowerCase();
    const recipientPhone = String(body.recipient_phone || '').trim();
    // A QR-only sheet reads the same rows but must never issue or rotate an
    // activation code, so no slip secret is generated for it.
    const qrOnly = body.qr_only === true;
    const assignment: any = { requested: !!recipientEmail, matched: false, card_code: null, username: null, note: '' };

    // An email that matches an existing account assigns the card to it. No match
    // never creates an account and never sends an invite: the card just prints
    // unassigned with the contact details kept on the record.
    if (recipientEmail) {
      const users = asArray(await sr.entities.User.filter({ email: recipientEmail }));
      const target = users[0] || null;
      if (!target) {
        assignment.note = 'No account uses that email. The card prints unassigned and no email was sent.';
      } else if (cards.length !== 1) {
        assignment.matched = true;
        assignment.note = 'That email matches an account, but a card is assigned one at a time. Print a single card to assign it.';
      } else if (cards[0].batch_type === 'free') {
        assignment.matched = true;
        assignment.note = 'Free giveaway cards bind themselves through the emailed code, so no account was assigned.';
      } else if (cards[0].owner_id && cards[0].owner_id !== target.id) {
        assignment.matched = true;
        assignment.note = 'That card already belongs to another account. Reassign it from the NFC Registry instead.';
      } else {
        const profiles = asArray(await sr.entities.BaddieProfile.filter({ created_by_id: target.id }, '-created_date', 1));
        const profile = profiles[0] || null;
        await sr.entities.NfcCard.update(cards[0].id, {
          owner_id: target.id,
          status: 'pending',
          claimed: false,
          claim_pin: null,
          assignment_source: 'admin_account',
          assigned_at: new Date().toISOString(),
          assigned_profile_id: profile?.id || '',
          assigned_username: profile?.username || '',
          activated_date: null,
          recipient_email: recipientEmail,
          recipient_phone: recipientPhone || cards[0].recipient_phone || '',
        });
        Object.assign(cards[0], { owner_id: target.id, status: 'pending', claimed: false, claim_pin: null });
        assignment.matched = true;
        assignment.card_code = cards[0].card_code;
        assignment.username = profile?.username || null;
        assignment.note = `Assigned to ${target.email}. No email was sent.`;
      }
    } else if (recipientPhone && cards.length === 1 && !cards[0].owner_id) {
      await sr.entities.NfcCard.update(cards[0].id, { recipient_phone: recipientPhone });
      cards[0].recipient_phone = recipientPhone;
    }

    const userIds = [...new Set(cards.map((c: any) => c.owner_id).filter(Boolean))];
    const [identities, profiles] = await Promise.all([
      userIds.length ? asArray(await base44.asServiceRole.entities.MemberIdentity.filter({ user_id: { $in: userIds } }, { limit: MAX_CARDS })) : [],
      userIds.length ? asArray(await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: { $in: userIds } }, { limit: MAX_CARDS })) : [],
    ]);
    const identityByUser = new Map(identities.map((i: any) => [i.user_id, i]));
    const profileByUser = new Map(profiles.map((p: any) => [p.created_by_id, p]));

    const rows = [];
    for (const card of cards) {
      const identity = identityByUser.get(card.owner_id);
      const profile = profileByUser.get(card.owner_id);
      const tapUrl = card.batch_type === 'free' ? freeCardUrl(card.card_code) : cardTapUrl(card.card_code);

      // Activation slip secret: paid cards only, and only while the product is
      // still unowned and unclaimed. The plaintext exists just long enough to be
      // printed; the record keeps its SHA-256 digest, which is what claimCard
      // checks. Printing a slip therefore issues a fresh secret for that card.
      let slipSecret = '';
      if (!qrOnly && card.batch_type !== 'free' && !card.owner_id && !card.claimed
          && ['active', 'pending'].includes(card.status)) {
        slipSecret = newActivationCode();
        // The printed secret must never match the card ID printed beside it.
        if (normalizeActivationCode(slipSecret) === normalizeActivationCode(card.card_code)) slipSecret = newActivationCode();
        await sr.entities.NfcCard.update(card.id, { claim_pin: await pinDigest(card.card_code, slipSecret) });
      }

      rows.push({
        id: card.id,
        card_code: card.card_code,
        // The public ID the slip prints. Its own field, so the slip can never be
        // fed the activation secret in its place.
        card_id: card.card_code,
        member_number: identity?.member_number || identity?.member_id || '',
        member_name: profile?.display_name || card.assigned_username || '',
        // Only a card made for someone new carries a name to print: an existing
        // card's nickname is a batch label, never a person.
        recipient_name: created ? String(body.recipient_name || '').trim() : '',
        username: profile?.username || card.assigned_username || '',
        status: card.status || '',
        batch_type: card.batch_type || 'paid',
        recipient_email: card.recipient_email || recipientEmail || '',
        recipient_phone: card.recipient_phone || recipientPhone || '',
        tap_url: tapUrl,
        qr_png: await qrPngDataUrl(tapUrl, 900),
        slip_secret: slipSecret,
      });
    }

    return Response.json({ cards: rows, assignment });
  } catch (error: any) {
    if (error?.status === 429) {
      const headers = error?.response?.headers || {};
      return Response.json({ error: error.message }, { status: 429, headers: { 'Retry-After': headers['retry-after'] || '60' } });
    }
    return Response.json({ error: error?.message || 'Unable to build print output' }, { status: 500 });
  }
}