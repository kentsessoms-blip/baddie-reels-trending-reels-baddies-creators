import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { cardTapUrl, freeCardUrl } from '../../shared/profileUrls.ts';
import { qrPngDataUrl } from '../../shared/nfcQr.ts';

// Admin-only print data. One member or a whole batch, with that product's real
// QR — the QR always encodes the card's own /t/ tap URL, never a profile link —
// plus the stable member number. The admin console renders the CR80 PDF and the
// CSV from this response.

const MAX_CARDS = 500;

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

    const cards = await loadCards(base44, body);
    if (!cards.length) return Response.json({ error: 'No cards matched that selection.' }, { status: 404 });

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
      rows.push({
        card_code: card.card_code,
        member_number: identity?.member_number || identity?.member_id || '',
        member_name: profile?.display_name || card.assigned_username || '',
        username: profile?.username || card.assigned_username || '',
        status: card.status || '',
        batch_type: card.batch_type || 'paid',
        tap_url: tapUrl,
        qr_png: await qrPngDataUrl(tapUrl, 900),
      });
    }

    return Response.json({ cards: rows });
  } catch (error: any) {
    if (error?.status === 429) {
      const headers = error?.response?.headers || {};
      return Response.json({ error: error.message }, { status: 429, headers: { 'Retry-After': headers['retry-after'] || '60' } });
    }
    return Response.json({ error: error?.message || 'Unable to build print output' }, { status: 500 });
  }
}