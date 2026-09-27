import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const { location = '', page = 0 } = await req.json();
    if (typeof location !== 'string' || location.length > 100 || !Number.isInteger(page) || page < 0 || page > 10000) {
      return Response.json({ error: 'Invalid filter or page' }, { status: 400 });
    }
    const query = location.trim()
      ? { location: { $regex: location.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }
      : {};
    const items = await base44.entities.BaddieProfile.filter(query, '-created_date', 21, page * 20);
    return Response.json({
      profiles: items.slice(0, 20).map((p) => ({ id: p.id, display_name: p.display_name, username: p.username, location: p.location, subscription_plan: p.subscription_plan })),
      hasMore: items.length > 20,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}