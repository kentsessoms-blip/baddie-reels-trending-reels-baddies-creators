import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { normalizeMemberLocation, syncMemberLocation } from '../../shared/memberLocation.ts';
import { effectiveLocationVisibility } from '../../shared/showcase.ts';
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (user?.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const body = await req.json().catch(() => ({}));
    const page = await base44.asServiceRole.entities.BaddieProfile.filter({}, { sort: 'created_date', limit: 15, cursor: body.cursor || undefined });
    const ids = page.items.map(p => p.id);
    const showcasePage = ids.length ? await base44.asServiceRole.entities.ShowcaseProfile.filter({ profile_id: { $in: ids } }, { limit: 50 }) : { items: [] };
    const byProfile = new Map(showcasePage.items.map(s => [s.profile_id, s]));
    const userIds = page.items.map(p => p.created_by_id).filter(Boolean);
    const users = userIds.length ? await base44.asServiceRole.entities.User.filter({ id: { $in: userIds } }, '-created_date', 50) : [];
    const byUser = new Map(users.map(u => [u.id, u]));
    let updated = 0;
    for (const profile of page.items) {
      if (!byUser.has(profile.created_by_id)) continue;
      const showcase = byProfile.get(profile.id);
      const source = profile.country_code ? profile : showcase?.country_code ? { ...showcase, location_visibility: effectiveLocationVisibility(showcase) } : byUser.get(profile.created_by_id);
      const location = normalizeMemberLocation(source, false);
      await syncMemberLocation(base44, profile.created_by_id, profile, location);
      updated++;
    }
    return Response.json({ updated, next_cursor: page.has_more ? page.next_cursor : null });
  } catch (error) { return Response.json({ error: error.message }, { status: 500 }); }
}