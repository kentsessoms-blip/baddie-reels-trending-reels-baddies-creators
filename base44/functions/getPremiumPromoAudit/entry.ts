import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { loadPremiumPromo } from '../../shared/premiumPromo.ts';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const [promo, members, activeProfileSubscriptions, paidBase44Subscriptions] = await Promise.all([
      loadPremiumPromo(base44),
      base44.asServiceRole.entities.User.count({}),
      base44.asServiceRole.entities.BaddieProfile.count({ subscription_status: 'active' }),
      base44.asServiceRole.entities.Base44Purchase.count({ status: 'paid' }),
    ]);

    return Response.json({
      promo,
      accounts: { total_members: members, active_profile_subscriptions: activeProfileSubscriptions },
      provider_recurring_charge_risk: {
        status: activeProfileSubscriptions || paidBase44Subscriptions ? 'owner_action_required' : 'no_recorded_active_subscription',
        recorded_base44_paid_subscriptions: paidBase44Subscriptions,
        message: activeProfileSubscriptions || paidBase44Subscriptions
          ? 'Existing provider-managed subscriptions may continue billing. This read-only audit does not pause, cancel, refund, or modify any provider subscription.'
          : 'No active recurring subscriptions were found in the app records checked. Provider-side verification is still required before production.'
      },
      checkout: { new_premium_checkout_blocked: promo.active },
      tested_status: 'configuration_loaded'
    });
  } catch (error) {
    return Response.json({ error: error.message || 'Unable to load promotion audit' }, { status: 500 });
  }
}