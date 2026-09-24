import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

// Admin-only: grant or revoke a permanent, Stripe-free (comped) membership
// on a member's BaddieProfile.
//
// - Server-enforced authorization: only role === 'admin' may call.
// - Resolves the target profile by @username, or by email (via the built-in
//   User entity, then matching the User id to a profile's created_by_id).
// - Grant (plan = 'basic' | 'pro' | 'vip'): sets subscription_plan, is_pro,
//   subscription_status 'active', clears any Stripe subscription linkage, and
//   marks membership_comped = true so the webhook never overwrites it.
// - Revoke (plan = 'free' or revoke = true): resets to the free plan and clears
//   the comped flag.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const plan = String(body.plan || '').toLowerCase();
    const username = body.username ? String(body.username).replace(/^@/, '').toLowerCase() : '';
    const email = body.email ? String(body.email).toLowerCase() : '';
    const revoke = !!body.revoke || plan === 'free';

    if (!username && !email) return Response.json({ error: 'Provide a username or email' }, { status: 400 });

    let profile: any = null;
    if (username) {
      const found = await base44.asServiceRole.entities.BaddieProfile.filter({ username });
      profile = found[0] || null;
    }
    if (!profile && email) {
      const users = await base44.asServiceRole.entities.User.filter({ email });
      const targetUser = (users || []).find((u) => (u.email || '').toLowerCase() === email);
      if (targetUser) {
        const found = await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: targetUser.id });
        profile = found[0] || null;
      }
    }
    if (!profile) return Response.json({ error: 'No profile found for that member' }, { status: 404 });

    let update: Record<string, any>;
    if (revoke) {
      update = {
        subscription_plan: 'free',
        is_pro: false,
        subscription_status: null,
        subscription_interval: null,
        membership_comped: false,
      };
    } else {
      if (!['basic', 'pro', 'vip'].includes(plan)) return Response.json({ error: 'Invalid plan' }, { status: 400 });
      update = {
        subscription_plan: plan,
        is_pro: plan !== 'basic',
        subscription_status: 'active',
        subscription_interval: null,
        stripe_subscription_id: null,
        membership_comped: true,
      };
    }

    await base44.asServiceRole.entities.BaddieProfile.update(profile.id, update);
    return Response.json({
      ok: true,
      profile_id: profile.id,
      username: profile.username,
      action: revoke ? 'revoked' : 'granted',
      plan: revoke ? 'free' : plan,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}