import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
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

    const items = await base44.asServiceRole.entities.VibeNotification.filter({ recipient_user_id: user.id }, '-created_date', 30);
    return Response.json({ items, unread: items.filter((item: any) => !item.read_at).length });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}