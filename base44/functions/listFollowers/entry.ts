import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

// Returns the follower list for a profile owner's dashboard. Only the profile
// owner (or an admin) may call this. Follower display names are resolved via
// the service role; if a user record can't be read, the entry degrades to
// "Anonymous" so the list still renders.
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
    if (profile.created_by_id !== user.id && user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const follows = await base44.asServiceRole.entities.Follow.filter({ profile_id: profileId }, '-created_date', 500);
    const followerIds = [...new Set(follows.map((f: any) => f.follower_user_id).filter(Boolean))];
    const users = await Promise.all(
      followerIds.map((id) => base44.asServiceRole.entities.User.get(id).catch(() => null))
    );
    const byId = new Map(users.filter(Boolean).map((u: any) => [u.id, u]));
    const followers = follows.map((f: any) => {
      const u: any = byId.get(f.follower_user_id);
      return {
        follower_user_id: f.follower_user_id,
        name: u?.full_name || u?.email || 'Anonymous',
        email: u?.email || null,
        created_date: f.created_date,
      };
    });
    return Response.json({ followers, count: follows.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}