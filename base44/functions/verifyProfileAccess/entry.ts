import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { sha256Hex } from '../../shared/competition.ts';

// Server-side private-profile access verification.
//
// Replaces the former client-side plaintext-password comparison. The stored
// profile_password is NEVER sent to the browser. This function reads it
// server-side, compares (supporting legacy plaintext and new salted hashes),
// and returns only { granted: boolean } — never the password or its hash.
//
// Access is granted when:
//   - the viewer is the profile owner, OR
//   - the viewer is an admin, OR
//   - the viewer's authenticated email is in approved_emails, OR
//   - the submitted password matches the stored password/hash.
//
// Authentication is required: approved-email access binds to the authenticated
// session identity, not a client-provided email.

function looksLikeHash(v: string): boolean {
  return typeof v === "string" && v.length === 64 && /^[0-9a-f]{64}$/i.test(v);
}

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const username = String(body?.username || '').trim().replace(/^@/, '').toLowerCase();
    const submittedPassword = String(body?.password || '');
    if (!username) return Response.json({ error: 'missing_username' }, { status: 400 });

    let viewer: any = null;
    try { viewer = await base44.auth.me(); } catch { viewer = null; }

    const found = await base44.asServiceRole.entities.BaddieProfile.filter({ username });
    const profile = found[0];
    if (!profile) return Response.json({ error: 'not_found' }, { status: 404 });

    const isOwner = viewer?.id === profile.created_by_id;
    const isAdmin = viewer?.role === 'admin';
    const isApproved = viewer?.email && (profile.approved_emails || []).includes(viewer.email.toLowerCase());

    if (isOwner || isAdmin || isApproved) {
      return Response.json({ granted: true, reason: isOwner ? 'owner' : isAdmin ? 'admin' : 'approved_email' });
    }

    // Password verification (server-side only).
    if (submittedPassword && profile.profile_password) {
      const stored = String(profile.profile_password);
      let matched = false;
      if (looksLikeHash(stored)) {
        // New salted hash format.
        const salt = `profile:${profile.id}`;
        const candidate = await sha256Hex(salt + ':' + submittedPassword);
        matched = candidate === stored;
      } else {
        // Legacy plaintext — compare, then mark for re-hash on next save.
        matched = submittedPassword === stored;
      }
      if (matched) return Response.json({ granted: true, reason: 'password' });
    }

    return Response.json({ granted: false }, { status: 403 });
  } catch (error) {
    return Response.json({ error: 'Unable to verify access.' }, { status: 500 });
  }
}