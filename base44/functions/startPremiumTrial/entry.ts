import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { entitlementFor, startTrialForUser, SELF_SERVE_WINDOW_DAYS } from '../../shared/premiumTrial.ts';

// Self-serve activation of the one-time 14-day Premium trial.
// - Caller identity comes from the session only; a user_id in the body is ignored.
// - Idempotent: a member who already has a trial record gets that record back.
// - Repeat-trial guarded, and refused for anyone already on a paid/comped plan.
// - Limited to registrations inside the self-serve window; older free accounts
//   are granted by an admin through adminGrantPremiumTrial (audited, one-time).
// No card, no charge, no subscription is created here.
const DAY_MS = 86400000;

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const profiles = await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: user.id });
    const profile = (profiles || [])[0] || null;

    const accountMs = new Date(user.created_date).getTime();
    if (Number.isFinite(accountMs) && Date.now() - accountMs > SELF_SERVE_WINDOW_DAYS * DAY_MS) {
      return Response.json({
        error: 'The self-serve trial offer is for new registrations. Ask an admin to grant your one-time trial.',
        code: 'self_serve_window_closed',
      }, { status: 403 });
    }

    const result = await startTrialForUser(base44, {
      userId: user.id,
      email: user.email,
      profileId: profile?.id,
      source: 'signup',
    });

    if (!result.created && result.reason === 'already_paid') {
      return Response.json({
        error: 'You already have an active paid plan, so no trial was started.',
        code: 'already_paid',
      }, { status: 409 });
    }

    const entitlement = await entitlementFor(base44, { userId: user.id, profile, trialRecord: result.trial });
    return Response.json({ ok: true, created: result.created, reason: result.reason, entitlement });
  } catch (error) {
    return Response.json({ error: 'Unable to start the trial right now.' }, { status: 500 });
  }
}