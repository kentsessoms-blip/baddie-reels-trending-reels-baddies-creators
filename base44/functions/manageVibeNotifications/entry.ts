import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => e.status === 401 ? null : Promise.reject(e));
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || 'list');

    if (action === 'mark_read') {
      const ids = Array.isArray(body?.ids) ? body.ids.map(String).filter(Boolean).slice(0, 50) : [];
      if (!ids.length) return Response.json({ error: 'missing_ids' }, { status: 400 });
      const records = await base44.asServiceRole.entities.VibeNotification.filter({ id: { $in: ids }, recipient_user_id: user.id }, '-created_date', 50);
      if (records.length) await base44.asServiceRole.entities.VibeNotification.bulkUpdate(records.map((item: any) => ({ id: item.id, read_at: new Date().toISOString() })));
      return Response.json({ updated: records.length });
    }

    if (action !== 'list') return Response.json({ error: 'unknown_action' }, { status: 400 });
    if (body.cursor && (typeof body.cursor !== 'string' || body.cursor.length > 2048)) return Response.json({ error: 'invalid_cursor' }, { status: 400 });
    const [page, unread] = await Promise.all([
      base44.asServiceRole.entities.VibeNotification.filter({ recipient_user_id: user.id }, { sort: '-created_date', limit: 30, cursor: body.cursor || undefined }),
      base44.asServiceRole.entities.VibeNotification.count({ recipient_user_id: user.id, $or: [{ read_at: { $exists: false } }, { read_at: null }, { read_at: '' }] }),
    ]);
    return Response.json({ items: page.items, unread, next_cursor: page.next_cursor, has_more: page.has_more });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}