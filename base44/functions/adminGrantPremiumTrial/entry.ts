import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { entitlementFor, startTrialForUser } from '../../shared/premiumTrial.ts';

// Admin-only, audited, one-time grant of the 14-day Premium trial to a single
// eligible existing Free account (used for the person currently setting up, and
// for accounts that predate the trial). Never bulk.
//
// Guards: caller must be an admin; the target must not already have a trial
// record, and must not hold a paid or comped plan — an existing paid subscriber
// is never downgraded or overwritten (this function only creates a trial record;
// it never touches billing fields). Every real grant writes an AdminAuditLog entry.
//
// dry_run (no writes, no audit) + simulate_now (test clock) let an admin preview
// eligibility and post-expiry state without changing anyone's account.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const admin = await base44.auth.me();
    if (!admin) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (admin.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const username = body?.username ? String(body.username).replace(/^@/, '').toLowerCase() : '';
    const email = body?.email ? String(body.email).toLowerCase() : '';
    const dryRun = body?.dry_run === true;
    const reason = body?.reason ? String(body.reason).slice(0, 300) : '';
    if (!username && !email) return Response.json({ error: 'Provide a username or email' }, { status: 400 });

    let account: any = null;
    let profile: any = null;
    if (username) {
      const found = await base44.asServiceRole.entities.BaddieProfile.filter({ username });
      profile = (found || [])[0] || null;
      if (profile) account = { id: profile.created_by_id, email: profile.email || '' };
    }
    if ((!account || !account.id) && email) {
      const users = await base44.asServiceRole.entities.User.filter({ email });
      const target = (users || []).find((u: any) => (u.email || '').toLowerCase() === email) || null;
      if (target) {
        account = { id: target.id, email: target.email };
        const found = await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: target.id });
        profile = (found || [])[0] || null;
      }
    }
    if (!account?.id) return Response.json({ error: 'No member found for that username or email' }, { status: 404 });

    const nowMs = body?.simulate_now && Number.isFinite(new Date(body.simulate_now).getTime())
      ? new Date(body.simulate_now).getTime()
      : Date.now();
    const before = await entitlementFor(base44, { userId: account.id, profile, nowMs });

    if (dryRun) {
      return Response.json({
        ok: true,
        dry_run: true,
        member: { user_id: account.id, email: account.email, username: profile?.username || null, display_name: profile?.display_name || null },
        would_grant: before.eligible_for_trial,
        entitlement: before,
      });
    }

    if (before.trial) {
      return Response.json({
        error: 'This member already received their one-time trial. Trials cannot be repeated.',
        code: 'trial_already_granted',
        entitlement: before,
      }, { status: 409 });
    }

    if (before.source === 'paid') {
      return Response.json({
        error: 'This member already has an active paid or comped plan. Their billing entitlement is untouched.',
        code: 'already_paid',
        entitlement: before,
      }, { status: 409 });
    }

    const result = await startTrialForUser(base44, {
      userId: account.id,
      email: account.email,
      profileId: profile?.id,
      source: 'admin_grant',
      grantedBy: admin.id,
      reason,
    });

    await base44.asServiceRole.entities.AdminAuditLog.create({
      action: 'grant_premium_trial',
      target_user_id: account.id,
      target_email: account.email || '',
      details: JSON.stringify({
        source: 'admin_grant',
        created: result.created,
        reason: reason || null,
        starts_at: result.trial?.started_at || null,
        ends_at: result.trial?.ends_at || null,
      }),
      description: `Granted the one-time 14-day Premium trial${profile?.username ? ` to @${profile.username}` : ''}`,
    }).catch(() => null);

    const entitlement = await entitlementFor(base44, { userId: account.id, profile, trialRecord: result.trial });
    return Response.json({ ok: true, created: result.created, reason: result.reason, entitlement });
  } catch (error) {
    return Response.json({ error: 'Unable to grant the trial.' }, { status: 500 });
  }
}