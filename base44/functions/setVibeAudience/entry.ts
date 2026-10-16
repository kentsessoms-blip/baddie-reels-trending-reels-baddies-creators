import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

const AUDIENCES = ['public', 'followers', 'vip'];

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const vibeId = String(body?.vibe_id || '');
    const audience = String(body?.audience || '');
    if (!/^[a-f0-9]{24}$/i.test(vibeId) || !AUDIENCES.includes(audience)) return Response.json({ error: 'invalid_request' }, { status: 400 });

    const rows = await base44.asServiceRole.entities.BaddieLink.filter({ id: vibeId, category: 'reel' }, '-created_date', 1);
    const vibe = rows[0];
    if (!vibe || (vibe.created_by_id !== user.id && user.role !== 'admin')) return Response.json({ error: 'vibe_not_found' }, { status: 404 });

    const existing = await base44.asServiceRole.entities.VibeAudience.filter({ vibe_id: vibeId }, '-created_date', 10);
    await Promise.all((existing || []).map((record: any) => base44.asServiceRole.entities.VibeAudience.delete(record.id)));
    const record = await base44.asServiceRole.entities.VibeAudience.create({ vibe_id: vibeId, audience });
    return Response.json({ audience: record.audience });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}