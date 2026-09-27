import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

// Admin-only override for profile-level age restriction.
// Actions:
//   set_status              -> sets age_restriction_status (none|pending_review|approved|rejected)
//   toggle_restricted       -> sets is_age_restricted (true/false)
//   set_requires_verified_age -> sets requires_verified_age (true/false)
// Always re-syncs the denormalized profile_is_age_restricted flag on the
// profile's BaddieLink records so link reads stay gated at the data layer.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const profileId = body?.profile_id;
    const action = body?.action;
    if (!profileId) return Response.json({ error: 'missing_profile_id' }, { status: 400 });

    const profile = await base44.asServiceRole.entities.BaddieProfile.get(profileId);
    if (!profile) return Response.json({ error: 'not_found' }, { status: 404 });

    const update: Record<string, any> = {};
    if (action === 'set_status') {
      const value = body?.value;
      if (!['none', 'pending_review', 'approved', 'rejected'].includes(value)) {
        return Response.json({ error: 'invalid_status' }, { status: 400 });
      }
      update.age_restriction_status = value;
    } else if (action === 'toggle_restricted') {
      update.is_age_restricted = !!body?.value;
      if (update.is_age_restricted && (profile.age_restriction_status || 'none') === 'none') {
        update.age_restriction_status = 'pending_review';
      }
      if (!update.is_age_restricted) update.age_restriction_status = 'none';
    } else if (action === 'set_requires_verified_age') {
      update.requires_verified_age = !!body?.value;
    } else {
      return Response.json({ error: 'invalid_action' }, { status: 400 });
    }

    const updated = await base44.asServiceRole.entities.BaddieProfile.update(profileId, update);
    await base44.asServiceRole.entities.BaddieLink.updateMany(
      { profile_id: profileId },
      { $set: { profile_is_age_restricted: !!updated.is_age_restricted } }
    );
    return Response.json({ profile: updated });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}