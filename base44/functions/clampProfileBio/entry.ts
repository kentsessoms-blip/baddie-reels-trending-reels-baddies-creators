import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

// Workflow backstop: called by the EnforceProfileBio workflow on every
// BaddieProfile create. Clamps bio to BIO_MAX and forces verified=false so a
// direct API create (which bypasses the createProfile function) cannot evade
// the bio limit or self-verify. Idempotent and downward-only (never sets
// verified=true, never lengthens bio).
const BIO_MAX = 2000;

function sanitizeBio(v: any): string {
  if (v == null) return "";
  return String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, BIO_MAX);
}

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const profileId = body?.profile_id;
    if (!profileId) return Response.json({ error: "Missing profile_id" }, { status: 400 });
    const profile = await base44.asServiceRole.entities.BaddieProfile.get(profileId);
    if (!profile) return Response.json({ error: "Not found" }, { status: 404 });

    const cleanBio = sanitizeBio(profile.bio);
    const needsClamp = cleanBio !== (profile.bio || "");
    const needsUnverify = profile.verified === true;
    if (!needsClamp && !needsUnverify) return Response.json({ ok: true, changed: false });

    const patch: Record<string, any> = {};
    if (needsClamp) patch.bio = cleanBio;
    if (needsUnverify) patch.verified = false;
    await base44.asServiceRole.entities.BaddieProfile.update(profileId, patch);
    return Response.json({ ok: true, changed: true, clamped: needsClamp, unverified: needsUnverify });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}