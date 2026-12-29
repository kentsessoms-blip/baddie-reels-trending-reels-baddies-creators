import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { SUBSCRIPTION_PLANS } from '../../shared/stripeConfig.ts';

// Server-side admin gate + live console metrics. Every admin screen calls this
// once on mount, so an admin route is protected by the server (403 for anyone
// else) rather than by a hidden link. Numbers come only from stored records.

function asArray(res: any): any[] {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.items)) return res.items;
  return [];
}

async function safeCount(promise: Promise<any>): Promise<number> {
  try {
    const value = await promise;
    return typeof value === 'number' ? value : 0;
  } catch (_e) {
    return 0;
  }
}

// Monthly recurring revenue per plan, from the authoritative price config.
function monthlyValue(plan: string, interval: string): number {
  const match = Object.values(SUBSCRIPTION_PLANS).find(
    (p: any) => p.plan === plan && (interval === 'yearly' ? p.interval === 'year' : p.interval === 'month')
  );
  if (!match) return 0;
  return (match as any).interval === 'year' ? (match as any).amount / 12 : (match as any).amount;
}

export default async function (req: Request): Promise<Response> {
  try {
    const body = await req.json().catch(() => ({}));
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
    if (!user || user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    if (body.action === 'gate') return Response.json({ admin: true });

    const now = new Date();
    const startToday = new Date(now); startToday.setUTCHours(0, 0, 0, 0);
    const start7d = new Date(now.getTime() - 7 * 864e5);
    const service = base44.asServiceRole.entities;

    const [
      users,
      newToday,
      new7d,
      members,
      cardOrders,
      cardsInRegistry,
      cardsClaimed,
      leads,
      profileViews,
      taps,
      pendingVerifications,
      openTickets,
      openReports,
      paidProfiles,
    ] = await Promise.all([
      service.User.filter({}, '-created_date', 10000).then(asArray).catch(() => []),
      safeCount(service.BaddieProfile.count({ created_date: { $gte: startToday.toISOString() } })),
      safeCount(service.BaddieProfile.count({ created_date: { $gte: start7d.toISOString() } })),
      safeCount(service.MemberIdentity.count({})),
      safeCount(service.CardOrder.count({})),
      safeCount(service.NfcCard.count({})),
      safeCount(service.NfcCard.count({ claimed: true })),
      safeCount(service.ContactLead.count({})),
      safeCount(service.ProfileVisit.count({})),
      safeCount(service.CardTap.count({})),
      safeCount(service.VerificationRequest.count({ status: 'pending' })),
      safeCount(service.SupportTicket.count({ status: 'open' })),
      safeCount(service.ModerationReport.count({ status: 'open' })),
      service.BaddieProfile.filter({ subscription_plan: { $ne: 'free' } }, '-created_date', 5000).then(asArray).catch(() => []),
    ]);

    const totalUsers = users.length;
    const suspended = users.filter((u: any) => u.status === 'suspended').length;
    const activeUsers = totalUsers - suspended;

    // MRR split by plan — only profiles whose subscription is live count.
    const planRows: Record<string, { plan: string; subscribers: number; mrr_cents: number }> = {};
    for (const profile of paidProfiles) {
      if (profile.subscription_status && !['active', 'trialing'].includes(profile.subscription_status)) continue;
      if (profile.membership_comped) continue;
      const plan = profile.subscription_plan || 'free';
      const interval = profile.subscription_interval || 'monthly';
      const row = planRows[plan] || { plan, subscribers: 0, mrr_cents: 0 };
      row.subscribers += 1;
      row.mrr_cents += Math.round(monthlyValue(plan, interval));
      planRows[plan] = row;
    }
    const mrrByPlan = Object.values(planRows).sort((a, b) => b.mrr_cents - a.mrr_cents);
    const mrrCents = mrrByPlan.reduce((sum, row) => sum + row.mrr_cents, 0);

    return Response.json({
      admin: true,
      generated_at: now.toISOString(),
      users: { total: totalUsers, active: activeUsers, suspended },
      profiles: { new_today: newToday, new_7d: new7d, members },
      revenue: { mrr_cents: mrrCents, by_plan: mrrByPlan },
      commerce: { card_orders: cardOrders, cards_in_registry: cardsInRegistry, cards_claimed: cardsClaimed },
      growth: { leads, profile_views: profileViews, nfc_taps: taps },
      open_work: {
        total: pendingVerifications + openTickets + openReports,
        verifications: pendingVerifications,
        tickets: openTickets,
        reports: openReports,
      },
    });
  } catch (error: any) {
    if (error?.status === 429) {
      const headers = error?.response?.headers || {};
      return Response.json({ error: error.message }, { status: 429, headers: { 'Retry-After': headers['retry-after'] || '60' } });
    }
    return Response.json({ error: error?.message || 'Unable to load admin metrics' }, { status: 500 });
  }
}