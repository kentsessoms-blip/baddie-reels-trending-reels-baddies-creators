import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

// Returns the public follower count for a profile plus whether the current
// viewer (if any) is following it. The count uses the service role so anonymous
// visitors can see it (Follow RLS blocks public reads); the "following" flag
// uses the user-scoped client so RLS naturally restricts it to the viewer's own
// follow records.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const profileId = String(body?.profile_id || '');
    if (!profileId) return Response.json({ error: 'missing_profile_id' }, { status: 400 });

    let viewer: any = null;
    try { viewer = await base44.auth.me(); } catch {}

    let following = false;
    if (viewer) {
      const existing = await base44.entities.Follow.filter({ follower_user_id: viewer.id, profile_id: profileId });
      following = Array.isArray(existing) && existing.length > 0;
    }
    const follower_count = await base44.asServiceRole.entities.Follow.count({ profile_id: profileId });
    return Response.json({ following, follower_count: follower_count || 0, viewer_id: viewer?.id || null });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}