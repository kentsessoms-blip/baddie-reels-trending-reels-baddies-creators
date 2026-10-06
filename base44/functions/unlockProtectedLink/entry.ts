import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { verifyAgeToken } from '../../shared/ageGate.ts';
import { decideAccess, checkLinkUnlock } from '../../shared/profileAccess.ts';
import { verifyGrant } from '../../shared/accessGrant.ts';
import { getGrantSecret } from '../../shared/accessKey.ts';

// Reveals the destination of a password/subscriber link ONLY after the server
// verifies the password or the authenticated viewer's email. The profile itself
// must also be reachable for this viewer (private grant, age attestation).
// Returns { url, promo_button_url } on success, 403 { granted:false } otherwise.

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const username = String(body?.username || '').trim().replace(/^@/, '').toLowerCase();
    const linkId = String(body?.link_id || '');
    if (!username || !linkId) return Response.json({ error: 'missing_params' }, { status: 400 });

    let viewer: any = null;
    try { viewer = await base44.auth.me(); } catch { viewer = null; }

    const found = await base44.asServiceRole.entities.BaddieProfile.filter({ username });
    const profile = found[0];
    if (!profile) return Response.json({ granted: false }, { status: 403 });

    let grantOk = false;
    if (typeof body?.access_grant === 'string' && body.access_grant) {
      grantOk = await verifyGrant(await getGrantSecret(base44), body.access_grant, profile);
    }
    const access = decideAccess({ profile, viewer, grantOk });
    if (access === 'paused' || access === 'locked') return Response.json({ granted: false }, { status: 403 });

    if (access === 'open' && profile.is_age_restricted) {
      const attested = !profile.requires_verified_age && await verifyAgeToken(body?.age_token || '', profile.id);
      if (!attested) return Response.json({ granted: false }, { status: 403 });
    }

    const links = await base44.asServiceRole.entities.BaddieLink.filter({ id: linkId });
    const link = links[0];
    // The link must belong to THIS profile and be enabled.
    if (!link || link.profile_id !== profile.id || link.enabled === false) {
      return Response.json({ granted: false }, { status: 403 });
    }

    const privileged = access === 'owner' || access === 'admin';
    const ok = privileged || checkLinkUnlock(link, { password: String(body?.password || '').slice(0, 200), viewerEmail: viewer?.email });
    if (!ok) return Response.json({ granted: false }, { status: 403 });

    return Response.json({ granted: true, url: link.url || '', promo_button_url: link.promo_button_url || '' });
  } catch (error) {
    return Response.json({ error: 'Unable to unlock link.' }, { status: 500 });
  }
}