import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  MAX_CATEGORIES,
  ORGANIZATION_ID,
  SHOWCASE_CATEGORIES,
  SHOWCASE_STATUS,
  asArray,
  countryNameFor,
  loadShowcaseConfig,
  normalizeCity,
  normalizeCountryCode,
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
    const action = ['status', 'save', 'withdraw'].includes(body?.action) ? body.action : 'status';
    const config = await loadShowcaseConfig(base44);

    const profiles = asArray(await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: user.id }, '-created_date', 1));
    const profile = profiles[0] || null;
    const restricted = await activeRestriction(base44, user.id);

    const existing = asArray(await base44.asServiceRole.entities.ShowcaseProfile.filter({
      organization_id: ORGANIZATION_ID,
      user_id: user.id,
    }, '-updated_date', 1))[0] || null;

    const respond = (settings: any) => {
      const checklist = showcaseChecklist(profile, settings, restricted);
      return Response.json({
        state_label: showcaseStateLabel(settings),
        settings: settings
          ? {
              id: settings.id,
              discovery_opt_in: settings.discovery_opt_in === true,
              showcase_status: settings.showcase_status || SHOWCASE_STATUS.DRAFT,
              categories: settings.categories || [],
              country_code: settings.country_code || '',
              country: settings.country || '',
              city: settings.city || '',
              city_visible: settings.city_visible !== false,
              admin_region: settings.admin_region || '',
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

    const raw = body?.settings || {};
    const categories = Array.isArray(raw.categories) ? raw.categories.filter((c: any) => SHOWCASE_CATEGORIES.includes(c)).slice(0, MAX_CATEGORIES) : [];
    const countryCode = raw.country_code ? normalizeCountryCode(raw.country_code) : (existing?.country_code || null);
    if (raw.country_code && !countryCode) {
      return Response.json({ error: 'Choose a country from the list.' }, { status: 400 });
    }
    const { city, cityKey } = normalizeCity(raw.city !== undefined ? raw.city : existing?.city);
    const { adminRegion, adminRegionKey } = normalizeRegionText(raw.admin_region !== undefined ? raw.admin_region : existing?.admin_region);
    const audienceMode = AUDIENCE_MODES.includes(raw.audience_mode) ? raw.audience_mode : (existing?.audience_mode || 'none');
    const wantsOptIn = raw.discovery_opt_in === true;

    if (wantsOptIn && !countryCode) {
      return Response.json({ error: 'Add your country before turning on discovery.' }, { status: 400 });
    }
    if (wantsOptIn && restricted) {
      return Response.json({ error: 'Your account is not in good standing, so discovery cannot be switched on.' }, { status: 403 });
    }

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
      city_visible: raw.city_visible !== false,
      admin_region: adminRegion,
      admin_region_key: adminRegionKey,
      audience_mode: audienceMode,
      discovery_opt_in: wantsOptIn,
      showcase_status: status,
      competition_consent: raw.competition_consent === true,
      publicity_consent: raw.publicity_consent === true,
    };

    if (wantsOptIn && existing?.discovery_opt_in !== true) payload.showcase_consent_at = new Date().toISOString();
    if (!wantsOptIn) {
      payload.competition_enrolled = false;
      payload.withdrawn_at = new Date().toISOString();
    }

    const saved = existing
      ? await base44.asServiceRole.entities.ShowcaseProfile.update(existing.id, payload)
      : await base44.asServiceRole.entities.ShowcaseProfile.create(payload);

    return respond(saved);
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}