import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { cleanInterests } from '../../shared/vibeInterests.ts';

// The member's BaddieVibes interests: the categories chosen at the intro step
// and editable later. Stored on their own BaddieProfile, written with the
// service role because a profile update is not a user-scoped write, and the
// value is always the authenticated member's own profile.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || 'get');

    const ownProfile = (await base44.asServiceRole.entities.BaddieProfile.filter(
      { created_by_id: user.id },
      '-created_date',
      1
    ))?.[0] || null;

    if (!ownProfile) return Response.json({ error: 'profile_not_found' }, { status: 404 });

    if (action === 'get') {
      return Response.json({ interests: cleanInterests(ownProfile.vibe_interests) });
    }

    if (action === 'save') {
      const interests = cleanInterests(body?.interests);
      await base44.asServiceRole.entities.BaddieProfile.update(ownProfile.id, { vibe_interests: interests });
      return Response.json({ interests, saved: true });
    }

    return Response.json({ error: 'unknown_action' }, { status: 400 });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}