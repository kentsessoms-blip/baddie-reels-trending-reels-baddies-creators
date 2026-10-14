import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { cardTapUrl } from '../../shared/profileUrls.ts';
import { readCounter, minimumNextNumber } from '../../shared/nfcCodes.ts';

const MAX_LIMIT = 200;

// Admin-only product dashboard feed: status, product type, whether the product
// is claimed, which customer account owns it, their current username, and the
// activation date. Public IDs only — no secrets are ever returned here.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const sr = base44.asServiceRole;
    const body = await req.json().catch(() => ({}));

    const query: Record<string, unknown> = {};
    if (body.status) query.status = String(body.status);
    if (body.product_type) query.product_type = String(body.product_type);
    if (body.claimed === true || body.claimed === false) query.claimed = body.claimed;
    const q = String(body.q || '').trim().slice(0, 60);
    if (q) {
      const safe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { card_code: { $regex: safe, $options: 'i' } },
        { nickname: { $regex: safe, $options: 'i' } },
        { assigned_username: { $regex: safe, $options: 'i' } },
      ];
    }

    const limit = Math.min(Math.max(parseInt(body.limit, 10) || 100, 1), MAX_LIMIT);
    const page = await sr.entities.NfcCard.filter(query, { sort: '-created_date', limit });
    const items = page.items || [];

    const ownerIds = [...new Set(items.map((c) => c.owner_id).filter(Boolean))];
    const userRes = ownerIds.length ? await sr.entities.User.filter({ id: { $in: ownerIds } }) : [];
    const users = Array.isArray(userRes) ? userRes : userRes.items || [];
    const emailById = new Map(users.map((u) => [u.id, u.email]));

    const [total, claimed, active, disabled, nextNumber, minimumNext] = await Promise.all([
      sr.entities.NfcCard.count({}),
      sr.entities.NfcCard.count({ claimed: true }),
      sr.entities.NfcCard.count({ status: 'active' }),
      sr.entities.NfcCard.count({ status: 'disabled' }),
      readCounter(sr),
      minimumNextNumber(sr),
    ]);

    return Response.json({
      items: items.map((c) => ({
        id: c.id,
        card_code: c.card_code,
        tap_url: cardTapUrl(c.card_code),
        product_type: c.product_type || 'card',
        nickname: c.nickname || '',
        status: c.status,
        claimed: !!c.claimed,
        owner_id: c.owner_id || '',
        owner_email: emailById.get(c.owner_id) || '',
        assigned_username: c.assigned_username || '',
        assignment_source: c.assignment_source || 'none',
        has_secret: !!c.claim_pin,
        created_date: c.created_date || null,
        assigned_at: c.assigned_at || null,
        activated_date: c.activated_date || null,
        tap_count: c.tap_count || 0,
        last_tapped: c.last_tapped || null,
      })),
      counts: { total, claimed, unclaimed: Math.max(total - claimed, 0), active, disabled },
      next_number: nextNumber,
      minimum_next_number: minimumNext,
      has_more: !!page.has_more,
    });
  } catch (error) {
    return Response.json({ error: error.message || 'Unable to load products.' }, { status: 500 });
  }
}