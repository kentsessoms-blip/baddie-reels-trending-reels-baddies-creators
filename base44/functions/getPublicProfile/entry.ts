import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { waitUntil } from 'base44:runtime';
import { verifyAgeToken } from '../../shared/ageGate.ts';
import { entitlementFor, applyEntitlement } from '../../shared/premiumTrial.ts';
import { restrictLinksForPublicOutput } from '../../shared/linkPolicy.ts';
import { safeProfileProjection, safeLinksProjection, safePortfolioProjection, minimalProfileProjection } from '../../shared/publicProjections.ts';
import { decideAccess } from '../../shared/profileAccess.ts';
import { verifyGrant } from '../../shared/accessGrant.ts';
import { getGrantSecret } from '../../shared/accessKey.ts';
import { findProfileByUsername, keepProfileAuthored } from '../../shared/profileLookup.ts';
import { loadAssistantConfig } from '../../shared/aiConfig.ts';

// Single server-side entry point for public profile reads.
// Direct entity reads of BaddieProfile/BaddieLink are owner/admin only (RLS), so
// this function is the only way for a visitor to reach profile body, links,
// media or contact details. Visitors always receive the safe projection;
// protected links have their destination withheld (see unlockProtectedLink).

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const username = String(body?.username || '').trim().replace(/^@/, '').toLowerCase();
    const ageToken = body?.age_token || '';
    const source = body?.source === 'qr' ? 'qr' : body?.source === 'nfc' ? 'nfc' : 'direct';
    const deviceType = body?.device_type || 'mobile';
    if (!username) return Response.json({ error: 'missing_username' }, { status: 400 });

    const storedProfile = await findProfileByUsername(base44, username);
    const isLegacyPlaceholder = (url) => /(?:^|\/)963005b68(?:_|[./])/i.test(String(url || ''));
    const profile = storedProfile && {
      ...storedProfile,
      cover_url: isLegacyPlaceholder(storedProfile.cover_url) ? '' : storedProfile.cover_url,
      photo_url: isLegacyPlaceholder(storedProfile.photo_url) ? '' : storedProfile.photo_url,
    };
    if (!profile) return Response.json({ error: 'not_found' }, { status: 404 });

    const entitlement = await entitlementFor(base44, { userId: profile.created_by_id, profile });
    const entitledProfile = applyEntitlement(profile, entitlement);

    let viewer: any = null;
    try { viewer = await base44.auth.me(); } catch {}

    let grantOk = false;
    if (typeof body?.access_grant === 'string' && body.access_grant) {
      grantOk = await verifyGrant(await getGrantSecret(base44), body.access_grant, profile);
    }

    const access = decideAccess({ profile, viewer, grantOk });

    // Owner and admin see their own full record (never the stored password hash).
    if (access === 'owner' || access === 'admin') {
      const [links, testimonials, portfolio] = await Promise.all([
        base44.asServiceRole.entities.BaddieLink.filter({ profile_id: profile.id }, 'order', 200),
        base44.asServiceRole.entities.Testimonial.filter({ profile_id: profile.id, pinned: true }, 'order', 50),
        base44.asServiceRole.entities.PortfolioItem.filter({ profile_id: profile.id, owner_id: profile.created_by_id }, '-created_date', 50),
      ]);
      const { profile_password: _omit, ...ownerProfile } = entitledProfile;
      return Response.json({
        restricted: false,
        owner: true,
        profile: ownerProfile,
        links: access === 'admin' ? links : restrictLinksForPublicOutput(links, entitlement),
        testimonials: testimonials.filter((t: any) => t.status !== 'draft'),
        portfolio: safePortfolioProjection(portfolio),
      });
    }

    if (access === 'paused') return Response.json({ restricted: true, paused: true, profile: minimalProfileProjection(profile) });
    if (access === 'locked') return Response.json({ restricted: true, private: true, profile: minimalProfileProjection(profile) });

    // Age-restricted profiles: self-attestation required (or verified-age block).
    if (profile.is_age_restricted) {
      if (profile.requires_verified_age) {
        return Response.json({ restricted: true, is_age_restricted: true, requires_verified_age: true, profile: minimalProfileProjection(profile) });
      }
      const attested = await verifyAgeToken(ageToken, profile.id);
      if (!attested) {
        return Response.json({ restricted: true, is_age_restricted: true, profile: minimalProfileProjection(profile) });
      }
    }

    const [rawLinks, rawTestimonials, rawPortfolio] = await Promise.all([
      base44.asServiceRole.entities.BaddieLink.filter({ profile_id: profile.id }, 'order', 200),
      base44.asServiceRole.entities.Testimonial.filter({ profile_id: profile.id, pinned: true }, 'order', 50),
      base44.asServiceRole.entities.PortfolioItem.filter({ profile_id: profile.id, owner_id: profile.created_by_id }, '-created_date', 50),
    ]);
    const links = await keepProfileAuthored(base44, profile, rawLinks);
    const testimonials = (rawTestimonials || []).filter((t: any) => t.owner_id === profile.created_by_id);
    // AI receptionist availability for the visitor UI only. The assistant's real
    // rules (approved facts only, age gating, screening, owner allowance) are
    // enforced inside baddieAiReceptionist — this just says whether to show it.
    const assistantConfig = entitlement.personal_ai ? await loadAssistantConfig(base44, profile.id) : null;
    waitUntil(base44.asServiceRole.entities.ProfileVisit.create({
      profile_id: profile.id,
      owner_id: profile.created_by_id,
      referrer: (body?.referrer || 'direct'),
      source,
      device_type: deviceType,
    }).catch(() => {}));
    return Response.json({
      restricted: false,
      profile: safeProfileProjection(entitledProfile, entitlement),
      links: safeLinksProjection(restrictLinksForPublicOutput(links, entitlement)),
      testimonials: testimonials.filter((t: any) => t.status !== 'draft'),
      portfolio: safePortfolioProjection(rawPortfolio),
      assistant: assistantConfig
        ? {
          available: true,
          name: assistantConfig.assistant_name,
          collect_leads: assistantConfig.collect_leads !== false,
        }
        : null,
    });
  } catch (error) {
    return Response.json({ error: 'Unable to load profile.' }, { status: 500 });
  }
}