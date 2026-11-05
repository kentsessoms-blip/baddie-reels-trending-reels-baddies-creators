import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  MAX_CATEGORIES,
  ORGANIZATION_ID,
  SHOWCASE_CATEGORIES,
  SHOWCASE_STATUS,
  asArray,
  countryNameFor,
  effectiveLocationVisibility,
  loadShowcaseConfig,
  locationVisibilityProblem,
  normalizeCity,
  normalizeCountryCode,
  normalizeLocationVisibility,
  normalizeRegionText,
  publicCompetitionState,
  regionsForCountry,
  showcaseChecklist,
  showcaseStateLabel,
} from '../../shared/showcase.ts';

// The only write path for a member's own discovery settings. Discovery is
// OFF for every existing and new account until the member turns it on here;
// nothing is ever published retroactively. Showcase status is admin-controlled,
// so an opt-in lands in pending_review rather than going live by itself.

import { normalizeMemberLocation, syncMemberLocation, STATE_NAMES } from '../../shared/memberLocation.ts';

const AUDIENCE_MODES = ['none', 'largest', 'combined'];

async function activeRestriction(base44: any, userId: string) {
  const rows = asArray(await base44.asServiceRole.entities.UserRestriction.filter({ user_id: userId, active: true }, '-created_date', 50));
  const now = Date.now();
  return rows.some((row: any) => {
    if (!['permanent_ban', 'temp_suspension'].includes(row.type)) return false;
    if (!row.expires_at) return true;
    const at = new Date(row.expires_at).getTime();
    return !Number.isFinite(at) || at > now;
  });
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = ['status', 'save', 'save_location', 'withdraw'].includes(body?.action) ? body.action : 'status';
    const config = await loadShowcaseConfig(base44);

    const profiles = asArray(await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: user.id }, '-created_date', 1));
    const profile = profiles[0] || null;
    const restricted = await activeRestriction(base44, user.id);

    const existing = asArray(await base44.asServiceRole.entities.ShowcaseProfile.filter({
      organization_id: ORGANIZATION_ID,
      user_id: user.id,
    }, '-updated_date', 1))[0] || null;

    const respond = (settings: any) => {
      if (!settings && profile?.country_code) settings = { ...profile, admin_region: STATE_NAMES[profile.country_code]?.[profile.state_code] || profile.state_code, location_source: 'manual' };
      const checklist = showcaseChecklist(profile, settings, restricted);
      return Response.json({
        state_label: showcaseStateLabel(settings),
        settings: settings
          ? {
              id: settings.id,
              discovery_opt_in: settings.discovery_opt_in === true,
              trucker_opt_in: settings.trucker_opt_in === true,
              showcase_status: settings.showcase_status || SHOWCASE_STATUS.DRAFT,
              categories: settings.categories || [],
              country_code: settings.country_code || '',
              country: settings.country || '',
              city: settings.city || '',
              admin_region: settings.admin_region || '',
              city_visible: effectiveLocationVisibility(settings) === 'city',
              location_visibility: effectiveLocationVisibility(settings),
              location_source: settings.location_source || 'unset',
              location_updated_at: settings.location_updated_at || null,
              baddest_baddie_interest: settings.baddest_baddie_interest === true,
              audience_mode: settings.audience_mode || 'none',
              competition_consent: settings.competition_consent === true,
              publicity_consent: settings.publicity_consent === true,
              verified: settings.verified === true,
              suspended_reason: settings.suspended_reason || '',
              review_note: settings.review_note || '',
              showcase_consent_at: settings.showcase_consent_at || null,
              withdrawn_at: settings.withdrawn_at || null,
            }
          : null,
        checklist,
        eligible: checklist.every((item: any) => item.met),
        has_profile: !!profile,
        competition: publicCompetitionState(config),
        college_collections_enabled: config.college_collections_enabled === true,
      });
    };

    if (action === 'status') return respond(existing);

    if (action === 'withdraw') {
      if (!existing) return respond(null);
      const updated = await base44.asServiceRole.entities.ShowcaseProfile.update(existing.id, {
        discovery_opt_in: false,
        showcase_status: SHOWCASE_STATUS.HIDDEN,
        competition_enrolled: false,
        withdrawn_at: new Date().toISOString(),
      });
      return respond(updated);
    }

    // action === 'save'
    if (!profile) {
      return Response.json({ error: 'Create your BaddieLink profile first.', state_label: 'Not set up yet' }, { status: 400 });
    }

    // Two write paths share this code: 'save' carries the whole discovery form,
    // 'save_location' carries only the structured location (the onboarding step
    // and Edit Profile use it, and it must not disturb discovery or consent
    // settings the member made elsewhere).
    const savingLocationOnly = action === 'save_location';
    const raw = savingLocationOnly ? (body?.location || {}) : (body?.settings || {});

    const categories = Array.isArray(raw.categories)
      ? raw.categories.filter((c: any) => SHOWCASE_CATEGORIES.includes(c)).slice(0, MAX_CATEGORIES)
      : (existing?.categories || []);
    const countryCode = raw.country_code !== undefined ? (String(raw.country_code).trim().toUpperCase() || null) : (existing?.country_code || profile?.country_code || null);
    if (raw.country_code && !countryCode) {
      return Response.json({ error: 'Choose a country from the list.' }, { status: 400 });
    }
    const { city, cityKey } = normalizeCity(raw.city !== undefined ? raw.city : existing?.city);
    const { adminRegion, adminRegionKey } = normalizeRegionText(raw.admin_region !== undefined ? raw.admin_region : existing?.admin_region);
    let canonicalLocation;
    try { canonicalLocation = normalizeMemberLocation({ country_code: countryCode, admin_region: adminRegion, city }); }
    catch (error) { return Response.json({ error: error.message }, { status: 400 }); }
    const audienceMode = AUDIENCE_MODES.includes(raw.audience_mode) ? raw.audience_mode : (existing?.audience_mode || 'none');

    // Visibility is 'private' until the member chooses otherwise, and a record
    // that predates the three-way setting keeps exactly the visibility already
    // chosen for it.
    const locationVisibility = normalizeLocationVisibility(raw.location_visibility)
      || (existing ? effectiveLocationVisibility(existing) : 'private');
    const locationProblem = locationVisibilityProblem(locationVisibility, { countryCode, city });
    if (locationProblem) return Response.json({ error: locationProblem }, { status: 400 });

    const wantsOptIn = raw.discovery_opt_in === undefined
      ? existing?.discovery_opt_in === true
      : raw.discovery_opt_in === true;

    if (wantsOptIn && !countryCode) {
      return Response.json({ error: 'Add your country before turning on discovery.' }, { status: 400 });
    }
    if (wantsOptIn && restricted) {
      return Response.json({ error: 'Your account is not in good standing, so discovery cannot be switched on.' }, { status: 403 });
    }

    // Interest in a future competition is a preference flag only. It never
    // enrols anyone, creates no subscription and sends nothing.
    const interestOn = raw.baddest_baddie_interest === undefined
      ? existing?.baddest_baddie_interest === true
      : raw.baddest_baddie_interest === true;

    const locationChanged = countryCode !== (existing?.country_code || null)
      || city !== (existing?.city || '')
      || adminRegion !== (existing?.admin_region || '')
      || locationVisibility !== (existing ? effectiveLocationVisibility(existing) : 'private');

    const wasApproved = existing?.showcase_status === SHOWCASE_STATUS.APPROVED;
    let status = existing?.showcase_status || SHOWCASE_STATUS.DRAFT;
    if (!existing) status = wantsOptIn ? SHOWCASE_STATUS.PENDING : SHOWCASE_STATUS.DRAFT;
    if (existing && !existing.discovery_opt_in && wantsOptIn) status = SHOWCASE_STATUS.PENDING;
    if (existing && existing.discovery_opt_in && !wantsOptIn) status = SHOWCASE_STATUS.HIDDEN;
    if (existing && existing.discovery_opt_in && wantsOptIn && !wasApproved && status !== SHOWCASE_STATUS.SUSPENDED) status = SHOWCASE_STATUS.PENDING;

    const payload: Record<string, any> = {
      organization_id: ORGANIZATION_ID,
      user_id: user.id,
      profile_id: profile.id,
      username: profile.username,
      display_name: profile.display_name || '',
      photo_url: profile.photo_url || '',
      categories,
      country_code: countryCode,
      country: countryNameFor(countryCode) || '',
      region_keys: regionsForCountry(countryCode),
      city,
      city_key: cityKey,
      // Kept in sync with the three-way setting so older reads stay correct.
      city_visible: locationVisibility === 'city',
      location_visibility: locationVisibility,
      location_source: !city && !adminRegion ? 'unset' : (raw.location_source === 'directory' ? 'directory' : 'manual'),
      admin_region: adminRegion,
      admin_region_key: adminRegionKey,
      audience_mode: audienceMode,
      discovery_opt_in: wantsOptIn,
      trucker_opt_in: !savingLocationOnly && typeof raw.trucker_opt_in === 'boolean' ? raw.trucker_opt_in : existing?.trucker_opt_in === true,
      showcase_status: status,
      competition_consent: savingLocationOnly ? existing?.competition_consent === true : raw.competition_consent === true,
      publicity_consent: savingLocationOnly ? existing?.publicity_consent === true : raw.publicity_consent === true,
      baddest_baddie_interest: interestOn,
    };

    if (locationChanged) payload.location_updated_at = new Date().toISOString();
    if (interestOn && existing?.baddest_baddie_interest !== true) payload.baddest_baddie_interest_at = new Date().toISOString();

    if (wantsOptIn && existing?.discovery_opt_in !== true) payload.showcase_consent_at = new Date().toISOString();
    if (!wantsOptIn) {
      payload.competition_enrolled = false;
      // Only a member who was actually in discovery can be recorded as having
      // withdrawn: saving a location without ever opting in is not a withdrawal.
      if (!savingLocationOnly || existing?.discovery_opt_in === true) payload.withdrawn_at = new Date().toISOString();
    }

    const saved = existing
      ? await base44.asServiceRole.entities.ShowcaseProfile.update(existing.id, payload)
      : await base44.asServiceRole.entities.ShowcaseProfile.create(payload);

    await syncMemberLocation(base44, user.id, profile, { ...canonicalLocation, location_visibility: locationVisibility });
    return respond(saved);
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}