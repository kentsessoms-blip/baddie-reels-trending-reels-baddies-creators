import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { pickCanonicalProfile } from '../../shared/profileAccess.ts';
import { isNewProfile, createTimePatch } from '../../shared/profileCreateGuard.ts';

// Workflow backstop: called by the EnforceProfileBio workflow on every
// BaddieProfile create. A direct API create bypasses the createProfile
// function, so this enforces create-time invariants:
//   - bio clamped to BIO_MAX, verified forced to false;
//   - billing/membership values planted in the create payload by a non-admin
//     creator are reset (see profileCreateGuard);
//   - a duplicate username is renamed so the original keeps its handle.
// Downward-only, and bounded to profiles created in the last 10 minutes, so
// calling this endpoint directly can never alter an established profile.
const BIO_MAX = 2000;

function sanitizeBio(v: any): string {
  if (v == null) return "";
  return String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, BIO_MAX);
}

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const profileId = body?.profile_id;
    if (!profileId) return Response.json({ error: "Missing profile_id" }, { status: 400 });
    const profile = await base44.asServiceRole.entities.BaddieProfile.get(profileId).catch(() => null);
    if (!profile) return Response.json({ error: "Not found" }, { status: 404 });
    if (!isNewProfile(profile)) return Response.json({ ok: true, changed: false, skipped: "not_new" });

    const creators = await base44.asServiceRole.entities.User.filter({ id: profile.created_by_id });
    const creator = (creators || [])[0];
    // Records stamped by the service account (no matching app user) or by an
    // admin are trusted; every member-created record is not.
    const trustedCreator = !creator || creator.role === "admin";

    const sameHandle = profile.username
      ? await base44.asServiceRole.entities.BaddieProfile.filter({ username: profile.username }, "created_date", 10)
      : [];
    const canonical = pickCanonicalProfile(sameHandle);
    const duplicateHandle = !!canonical && canonical.id !== profile.id;

    const patch = createTimePatch(profile, { trustedCreator, duplicateHandle });
    const cleanBio = sanitizeBio(profile.bio);
    if (cleanBio !== (profile.bio || "")) patch.bio = cleanBio;
    if (!Object.keys(patch).length) return Response.json({ ok: true, changed: false });

    await base44.asServiceRole.entities.BaddieProfile.update(profileId, patch);
    return Response.json({ ok: true, changed: true, fields: Object.keys(patch) });
  } catch (error) {
    return Response.json({ error: "Unable to enforce profile rules." }, { status: 500 });
  }
}