import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { normalizeMemberLocation, syncMemberLocation, STATE_NAMES } from '../../shared/memberLocation.ts';
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await req.json();
    let location;
    try { location = normalizeMemberLocation(body.location || {}); } catch (error) { return Response.json({ error: error.message }, { status: 400 }); }
    const page = await base44.entities.BaddieProfile.filter({ created_by_id: user.id }, { limit: 1 });
    const profile = page.items[0] || null;
    await syncMemberLocation(base44, user.id, profile, location);
    const showcase = await base44.asServiceRole.entities.ShowcaseProfile.filter({ user_id: user.id }, { limit: 1 });
    if (showcase.items[0]) await base44.asServiceRole.entities.ShowcaseProfile.update(showcase.items[0].id, {
      country_code: location.country_code, city: location.city, city_key: location.city_key,
      admin_region: STATE_NAMES[location.country_code]?.[location.state_code] || location.state_code,
      location_visibility: location.location_visibility, city_visible: location.location_visibility === 'city',
    });
    return Response.json({ location });
  } catch (error) { return Response.json({ error: error.message }, { status: 500 }); }
}