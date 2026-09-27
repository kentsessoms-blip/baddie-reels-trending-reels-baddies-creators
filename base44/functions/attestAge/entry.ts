import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { issueAgeToken } from '../../shared/ageGate.ts';

// Issues a session-scoped self-attestation token for an 18+ profile.
//
// This records the visitor's click on "I am 18 or older". It is a self-
// declaration only — not age verification, not legal compliance, and not proof
// of adulthood. It is intentionally refused when the profile requires verified
// age, so that stronger-assurance content is never unlocked by a click alone.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const username = String(body?.username || '').trim().replace(/^@/, '').toLowerCase();
    if (!username) return Response.json({ error: 'missing_username' }, { status: 400 });

    const found = await base44.asServiceRole.entities.BaddieProfile.filter({ username });
    const profile = found[0];
    if (!profile) return Response.json({ error: 'not_found' }, { status: 404 });
    if (!profile.is_age_restricted) return Response.json({ error: 'not_restricted' }, { status: 400 });
    if (profile.requires_verified_age) {
      return Response.json({
        error: 'requires_verified_age',
        message: 'This profile requires verified age. Self-attestation is not sufficient.',
      }, { status: 403 });
    }

    const { token, expires_at } = await issueAgeToken(profile.id);
    return Response.json({ age_token: token, expires_at });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}