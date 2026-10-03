import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { startTrialForUser, SIGNUP_GRANT_WINDOW_HOURS } from '../../shared/premiumTrial.ts';

// Called by the "Start Premium Trial" workflow on a new registration (app_user_auth
// signup). Every new member is offered one 14-day Premium trial — no card, no
// charge, no subscription.
//
// This endpoint takes a user_id instead of a session, so it is bounded: the grant
// only succeeds for an account created within SIGNUP_GRANT_WINDOW_HOURS, which
// keeps it a genuine signup grant and prevents back-granting trials to settled
// accounts. The grant itself is idempotent and refuses paid/comped members.
const HOUR_MS = 3600000;

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const userId = String(body?.user_id || '');
    const email = body?.email ? String(body.email).toLowerCase() : '';
    if (!userId) return Response.json({ error: 'Missing user_id' }, { status: 400 });

    let account: any = null;
    if (email) {
      const users = await base44.asServiceRole.entities.User.filter({ email });
      account = (users || []).find((u: any) => u.id === userId) || null;
    }
    if (!account) return Response.json({ error: 'Unknown member' }, { status: 404 });

    const createdMs = new Date(account.created_date).getTime();
    if (!Number.isFinite(createdMs) || Date.now() - createdMs > SIGNUP_GRANT_WINDOW_HOURS * HOUR_MS) {
      return Response.json({ error: 'Signup trial window closed' }, { status: 403 });
    }

    const result = await startTrialForUser(base44, { userId, email, source: 'signup' });
    return Response.json({
      ok: true,
      created: result.created,
      reason: result.reason,
      starts_at: result.trial?.started_at || null,
      ends_at: result.trial?.ends_at || null,
    });
  } catch (error) {
    return Response.json({ error: 'Unable to start the signup trial.' }, { status: 500 });
  }
}