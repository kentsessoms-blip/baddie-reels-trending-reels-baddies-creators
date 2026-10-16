import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

// Follow / unfollow a profile. Requires a signed-in user. The follow record is
// created/deleted with the user-scoped client so RLS enforces ownership, and
// follower_user_id is always the authenticated user (never caller-supplied).
// The returned follower_count uses the service role so the new total is public.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const profileId = String(body?.profile_id || '');
    if (!profileId) return Response.json({ error: 'missing_profile_id' }, { status: 400 });

    const profile = await base44.asServiceRole.entities.BaddieProfile.get(profileId);
    if (!profile) return Response.json({ error: 'profile_not_found' }, { status: 404 });
    if (profile.created_by_id === user.id) return Response.json({ error: 'cannot_follow_self' }, { status: 400 });

    const existing = await base44.entities.Follow.filter({ follower_user_id: user.id, profile_id: profileId });
    let following: boolean;
    if (existing && existing.length > 0) {
      await base44.entities.Follow.delete(existing[0].id);
      following = false;
    } else {
      await base44.entities.Follow.create({
        follower_user_id: user.id,
        target_user_id: profile.created_by_id,
        profile_id: profileId,
      });
      await base44.asServiceRole.entities.VibeNotification.create({ recipient_user_id: profile.created_by_id, actor_user_id: user.id, actor_name: user.full_name || 'A Baddie', type: 'follow' });
      following = true;
    }
    const follower_count = await base44.asServiceRole.entities.Follow.count({ profile_id: profileId });
    return Response.json({ following, follower_count: follower_count || 0 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}