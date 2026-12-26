import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { canonicalProfileUrl } from '../../shared/profileUrls.ts';

const arr = (r: any): any[] => Array.isArray(r) ? r : (r?.items ?? []);

// Public canonical member-QR resolver: /m/:token -> the member's primary
// profile, respecting the existing privacy gates. Never returns the member
// number, owner id, or any private field. A private/paused profile yields
// "profile_unavailable" exactly like a physical-card tap.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const token = String(body?.token || '').trim();
    if (!token) return Response.json({ error: 'missing_token' }, { status: 400 });
    const sr = base44.asServiceRole;

    const found = await sr.entities.MemberIdentity.filter({ public_token: token }, { limit: 1 }).then(arr);
    const identity = found[0];
    if (!identity) return Response.json({ error: 'not_found' }, { status: 404 });
    if (identity.status !== 'active') return Response.json({ error: 'unavailable' }, { status: 403 });

    let profile: any = null;
    if (identity.primary_profile_id) {
      profile = await sr.entities.BaddieProfile.get(identity.primary_profile_id).catch(() => null);
    }
    if (!profile) {
      const profiles = await sr.entities.BaddieProfile.filter({ created_by_id: identity.user_id }, { limit: 1 }).then(arr);
      profile = profiles[0] || null;
    }
    if (!profile || profile.created_by_id !== identity.user_id || (profile.organization_id && profile.organization_id !== 'baddietap')) return Response.json({ error: 'no_profile' }, { status: 404 });

    const visibility = profile.visibility || (profile.is_private ? 'private' : 'public');
    if (visibility !== 'public') return Response.json({ error: 'profile_unavailable' }, { status: 403 });

    return Response.json({ username: profile.username, profile_url: canonicalProfileUrl(profile.username) + '?source=qr' });
  } catch (error) {
    return Response.json({ error: 'Unable to resolve this link.' }, { status: 500 });
  }
}