import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// First-1000 Vibes trial: an authenticated member claims one month of
// BaddieVibes (links, native upload, pin-to-top) for free. One claim per
// profile, capped at 1000 claims. The claim grants Vibes access ONLY — AI and
// the member Store stay paid-Premium-only (see entitlementFor in premiumTrial).
//
// The claim is created as the service role so a member cannot bypass the cap or
// the one-per-profile rule by writing to the entity directly.

const VIBES_TRIAL_DAYS = 30;
const VIBES_TRIAL_CAP = 1000;
const VIBES_TRIAL_SOURCE = 'vibes1000';
const DAY_MS = 86400000;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id }, '-created_date', 1);
    const profile = (profiles || [])[0] || null;
    if (!profile) return Response.json({ error: 'profile_not_found' }, { status: 404 });

    // One claim per profile (and per user).
    const existing = await base44.asServiceRole.entities.TrialClaim.filter(
      { $or: [{ profile_id: profile.id }, { user_id: user.id }] },
      '-claimed_at',
      5,
    );
    if (existing && existing.length) {
      return Response.json({ claimed: false, reason: 'already_claimed', claim: existing[0] });
    }

    // Cap check.
    const used = Number(await base44.asServiceRole.entities.TrialClaim.count({ source: VIBES_TRIAL_SOURCE })) || 0;
    if (used >= VIBES_TRIAL_CAP) {
      return Response.json({ claimed: false, reason: 'campaign_full' });
    }

    const now = new Date();
    const claim = await base44.asServiceRole.entities.TrialClaim.create({
      organization_id: 'baddietap',
      profile_id: profile.id,
      user_id: user.id,
      source: VIBES_TRIAL_SOURCE,
      claimed_at: now.toISOString(),
      expires_at: new Date(now.getTime() + VIBES_TRIAL_DAYS * DAY_MS).toISOString(),
      status: 'active',
      converted: false,
    });

    return Response.json({
      claimed: true,
      claim,
      spots_left: Math.max(0, VIBES_TRIAL_CAP - used - 1),
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}