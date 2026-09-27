import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { waitUntil } from 'base44:runtime';
import { verifyAgeToken } from '../../shared/ageGate.ts';

// Single server-side entry point for public profile reads.
// Enforces the 18+ age gate at the data layer: age-restricted profiles return
// only minimal identity (username + display name) until a valid self-attestation
// token is presented (or the visitor is the owner / an admin). Direct entity
// reads are also blocked by RLS, so this function is the only way for a visitor
// to reach profile body, links, media, or contact details.
function minimalProfile(p: any) {
  return {
    id: p.id,
    username: p.username,
    display_name: p.display_name,
    visibility: p.visibility || (p.is_private ? 'private' : 'public'),
    is_age_restricted: !!p.is_age_restricted,
    requires_verified_age: !!p.requires_verified_age,
  };
}

function recordVisit(base44: any, profile: any) {
  const visitSource = new URLSearchParams('').get('source'); // placeholder; source passed by caller page
  waitUntil(base44.asServiceRole.entities.ProfileVisit.create({
    profile_id: profile.id,
    owner_id: profile.created_by_id,
    referrer: 'direct',
    source: 'direct',
    device_type: 'mobile',
  }).catch(() => {}));
}

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const username = String(body?.username || '').trim().replace(/^@/, '').toLowerCase();
    const ageToken = body?.age_token || '';
    const source = body?.source === 'qr' ? 'qr' : body?.source === 'nfc' ? 'nfc' : 'direct';
    const deviceType = body?.device_type || 'mobile';
    if (!username) return Response.json({ error: 'missing_username' }, { status: 400 });

    const found = await base44.asServiceRole.entities.BaddieProfile.filter({ username });
    const profile = found[0];
    if (!profile) return Response.json({ error: 'not_found' }, { status: 404 });

    let viewer: any = null;
    try { viewer = await base44.auth.me(); } catch {}
    const isOwner = viewer?.id === profile.created_by_id;
    const isAdmin = viewer?.role === 'admin';
    const isApproved = (profile.approved_emails || []).includes(viewer?.email?.toLowerCase());

    const visibility = profile.visibility || (profile.is_private ? 'private' : 'public');
    const ageRestricted = !!profile.is_age_restricted;

    // Owner and admin always see the full profile.
    if (isOwner || isAdmin) {
      const [links, testimonials] = await Promise.all([
        base44.asServiceRole.entities.BaddieLink.filter({ profile_id: profile.id }, 'order', 200),
        base44.asServiceRole.entities.Testimonial.filter({ profile_id: profile.id, pinned: true }, 'order', 50),
      ]);
      return Response.json({
        restricted: false,
        owner: true,
        profile,
        links,
        testimonials: testimonials.filter((t: any) => t.status !== 'draft'),
      });
    }

    // Age-restricted profiles: self-attestation required (or verified-age block).
    if (ageRestricted) {
      if (profile.requires_verified_age) {
        // Self-attestation is intentionally insufficient for this profile.
        return Response.json({ restricted: true, requires_verified_age: true, profile: minimalProfile(profile) });
      }
      const attested = await verifyAgeToken(ageToken, profile.id);
      if (!attested) {
        return Response.json({ restricted: true, profile: minimalProfile(profile) });
      }
      const [links, testimonials] = await Promise.all([
        base44.asServiceRole.entities.BaddieLink.filter({ profile_id: profile.id }, 'order', 200),
        base44.asServiceRole.entities.Testimonial.filter({ profile_id: profile.id, pinned: true }, 'order', 50),
      ]);
      waitUntil(base44.asServiceRole.entities.ProfileVisit.create({
        profile_id: profile.id,
        owner_id: profile.created_by_id,
        referrer: 'direct',
        source,
        device_type: deviceType,
      }).catch(() => {}));
      return Response.json({
        restricted: false,
        profile,
        links,
        testimonials: testimonials.filter((t: any) => t.status !== 'draft'),
      });
    }

    // Non-age-restricted profiles: preserve existing visibility behavior.
    if (visibility === 'paused') return Response.json({ error: 'profile_unavailable' }, { status: 403 });
    if (visibility === 'private' && !isApproved) {
      return Response.json({ restricted: true, private: true, profile: minimalProfile(profile) });
    }

    const [links, testimonials] = await Promise.all([
      base44.asServiceRole.entities.BaddieLink.filter({ profile_id: profile.id }, 'order', 200),
      base44.asServiceRole.entities.Testimonial.filter({ profile_id: profile.id, pinned: true }, 'order', 50),
    ]);
    waitUntil(base44.asServiceRole.entities.ProfileVisit.create({
      profile_id: profile.id,
      owner_id: profile.created_by_id,
      referrer: 'direct',
      source,
      device_type: deviceType,
    }).catch(() => {}));
    return Response.json({
      restricted: false,
      profile,
      links,
      testimonials: testimonials.filter((t: any) => t.status !== 'draft'),
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}