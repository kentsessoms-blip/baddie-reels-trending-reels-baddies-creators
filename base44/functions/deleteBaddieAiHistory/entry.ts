import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// "Delete My AI History" — the member's own control over their private AI
// conversations. Deletes one conversation or every conversation they own.
// Nothing else is touched: the usage log (metadata only) and any moderation
// flag raised for human review are separate records and are not member-deletable.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const conversationId = String(body?.conversation_id || '').trim();

    if (conversationId) {
      const row = await base44.asServiceRole.entities.AiConversation.get(conversationId).catch(() => null);
      if (!row) return Response.json({ error: 'Not found' }, { status: 404 });
      if (row.user_id !== user.id && user.role !== 'admin') {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
      await base44.asServiceRole.entities.AiConversation.delete(conversationId);
      return Response.json({ deleted: 1, scope: 'one' });
    }

    const owned = await base44.asServiceRole.entities.AiConversation.count({ user_id: user.id }).catch(() => 0);
    if (!owned) return Response.json({ deleted: 0, scope: 'all' });
    await base44.asServiceRole.entities.AiConversation.deleteMany({ user_id: user.id });
    return Response.json({ deleted: Number(owned) || 0, scope: 'all' });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}