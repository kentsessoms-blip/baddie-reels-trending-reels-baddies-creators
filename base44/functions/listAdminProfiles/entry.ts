import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PROFILE_FIELDS = (p, email) => ({
  id: p.id,
  display_name: p.display_name,
  username: p.username,
  email: email || '',
  location: p.location || '',
  subscription_plan: p.subscription_plan || 'free',
  created_date: p.created_date,
  visibility: p.visibility || 'public',
  is_age_restricted: !!p.is_age_restricted,
  age_restriction_status: p.age_restriction_status || 'none',
  requires_verified_age: !!p.requires_verified_age,
});

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const { query = '', page = 0 } = await req.json();
    if (typeof query !== 'string' || query.length > 100 || !Number.isInteger(page) || page < 0 || page > 10000) {
      return Response.json({ error: 'Invalid query or page' }, { status: 400 });
    }

    const q = query.trim().replace(/^@/, '');
    let profileQuery = {};
    if (q.includes('@')) {
      const users = await base44.entities.User.filter({ email: { $regex: escapeRegex(q), $options: 'i' } }, '-created_date', 50);
      const ownerIds = users.map((u) => u.id);
      if (!ownerIds.length) return Response.json({ profiles: [], hasMore: false });
      profileQuery = { created_by_id: { $in: ownerIds } };
    } else if (q) {
      profileQuery = { $or: [
        { display_name: { $regex: escapeRegex(q), $options: 'i' } },
        { username: { $regex: escapeRegex(q), $options: 'i' } },
      ]};
    }

    const items = await base44.entities.BaddieProfile.filter(profileQuery, '-created_date', 21, page * 20);
    const ownerIds = [...new Set(items.map((p) => p.created_by_id).filter(Boolean))];
    let emailMap = {};
    if (ownerIds.length) {
      const users = await base44.entities.User.filter({ id: { $in: ownerIds } }, '-created_date', 100);
      emailMap = Object.fromEntries(users.map((u) => [u.id, u.email]));
    }

    return Response.json({
      profiles: items.slice(0, 20).map((p) => PROFILE_FIELDS(p, emailMap[p.created_by_id])),
      hasMore: items.length > 20,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}