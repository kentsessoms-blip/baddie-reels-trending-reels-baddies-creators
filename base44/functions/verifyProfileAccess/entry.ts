import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { sha256Hex } from '../../shared/competition.ts';
import { decideAccess, timingSafeEqualStr } from '../../shared/profileAccess.ts';
import { issueGrant } from '../../shared/accessGrant.ts';
import { getGrantSecret } from '../../shared/accessKey.ts';

// Server-side private-profile access verification.
// The stored profile_password is NEVER sent to the browser. Returns only
// { granted, access_grant?, expires_at? }. A grant is a signed, profile-bound,
// short-lived token that unlocks the VISITOR projection only (no ownership).
// Owners/admins are told they have access but receive no grant: they read their
// own data directly.

function looksLikeHash(v: string): boolean {
  return typeof v === "string" && v.length === 64 && /^[0-9a-f]{64}$/i.test(v);
}

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const username = String(body?.username || '').trim().replace(/^@/, '').toLowerCase();
    const submittedPassword = String(body?.password || '').slice(0, 200);
    if (!username) return Response.json({ error: 'missing_username' }, { status: 400 });

    let viewer: any = null;
    try { viewer = await base44.auth.me(); } catch { viewer = null; }

    const found = await base44.asServiceRole.entities.BaddieProfile.filter({ username });
    const profile = found[0];
    if (!profile) return Response.json({ error: 'not_found' }, { status: 404 });

    const access = decideAccess({ profile, viewer, grantOk: false });
    if (access === 'owner' || access === 'admin') {
      return Response.json({ granted: true, reason: access });
    }
    if (access === 'paused') return Response.json({ granted: false }, { status: 403 });

    let reason = '';
    if (access === 'open') {
      // Not locked for this viewer (public, or approved email on a private profile).
      reason = 'approved_email';
    } else if (submittedPassword && profile.profile_password) {
      const stored = String(profile.profile_password);
      let matched = false;
      if (looksLikeHash(stored)) {
        const candidate = await sha256Hex(`profile:${profile.id}:${submittedPassword}`);
        matched = timingSafeEqualStr(candidate, stored.toLowerCase());
      } else {
        matched = timingSafeEqualStr(submittedPassword, stored);
      }
      if (matched) reason = 'password';
    }

    if (!reason) return Response.json({ granted: false }, { status: 403 });

    const secret = await getGrantSecret(base44);
    const grant = await issueGrant(secret, profile);
    return Response.json({ granted: true, reason, access_grant: grant.token, expires_at: grant.expires_at });
  } catch (error) {
    return Response.json({ error: 'Unable to verify access.' }, { status: 500 });
  }
}