import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { asArray } from '../../shared/consentPolicy.ts';

// Read-only consent records for staff. The server is the gate: no admin, no
// rows, whatever the UI shows.
async function memberLookup(userClient: any, ids: string[]) {
  const unique = [...new Set(ids.filter(Boolean))];
  if (!unique.length) return {};
  try {
    const rows = asArray(await userClient.entities.User.filter({ id: { $in: unique } }, { limit: 200 }));
    const map: Record<string, any> = {};
    for (const row of rows) map[row.id] = { email: row.email || '', full_name: row.full_name || '' };
    return map;
  } catch (_e) {
    return {};
  }
}

export default async function (req: Request): Promise<Response> {
  try {
    if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const db = base44.asServiceRole.entities;

    if (body.action === 'member_history') {
      const userId = String(body.user_id || '');
      if (!userId) return Response.json({ error: 'A member id is required.' }, { status: 400 });
      const rows = asArray(await db.ConsentRecord.filter({ user_id: userId }, { sort: '-created_date', limit: 200 }));
      const member = await base44.entities.User.get(userId).catch((e: any) => (e?.status === 404 ? null : Promise.reject(e)));
      return Response.json({
        member: member ? { id: member.id, email: member.email || '', full_name: member.full_name || '' } : null,
        items: rows,
      });
    }

    const query: Record<string, any> = {};
    const category = String(body.category || 'all');
    if (category === 'analytics') query.analytics = true;
    if (category === 'advertising') query.advertising = true;
    if (category === 'essentials') {
      query.analytics = false;
      query.advertising = false;
    }

    const from = String(body.from || '');
    const to = String(body.to || '');
    if (from || to) {
      query.created_date = {};
      if (from) query.created_date.$gte = new Date(from).toISOString();
      if (to) query.created_date.$lte = new Date(`${to}T23:59:59.999Z`).toISOString();
    }

    const search = String(body.search || '').trim().slice(0, 120);
    if (search) {
      const ors: any[] = [{ visitor_id: { $regex: search } }, { user_id: search }, { page: { $regex: search } }];
      // An email is resolved to member ids first; the records then match on them.
      try {
        const members = asArray(await base44.entities.User.filter({ email: search }, { limit: 20 }));
        const ids = members.map((row: any) => row.id).filter(Boolean);
        if (ids.length) ors.push({ user_id: { $in: ids } });
      } catch (_e) {
        // A lookup failure only narrows the search, never widens it.
      }
      query.$or = ors;
    }

    const [page, total] = await Promise.all([
      db.ConsentRecord.filter(query, { sort: '-created_date', limit: 50 }),
      db.ConsentRecord.count(query).catch(() => null),
    ]);
    const items = asArray(page);
    const members = await memberLookup(base44, items.map((row: any) => row.user_id));
    const rows = items.map((row: any) => ({
      ...row,
      member_email: members[row.user_id]?.email || '',
      member_name: members[row.user_id]?.full_name || '',
    }));

    return Response.json({
      items: rows,
      total: typeof total === 'number' ? total : rows.length,
      has_more: !!page?.has_more,
      filters: { category, from, to, search },
    });
  } catch (error: any) {
    console.error('adminConsentRecords failed', { message: error?.message });
    if (error?.status === 429) {
      const { headers } = error.originalError?.response ?? error.response ?? error;
      return Response.json({ error: error.message }, { status: 429, headers: { 'Retry-After': headers?.get?.('retry-after') ?? '60' } });
    }
    return Response.json({ error: 'Consent records could not be loaded.' }, { status: 500 });
  }
}