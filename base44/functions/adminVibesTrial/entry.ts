import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { hasPaidEntitlement } from '../../shared/premiumTrial.ts';

// Admin view of the First-1000 Vibes trial: total claims, spots left, and which
// claimers converted to a paid Premium plan. Conversion is backfilled lazily
// here by checking each claimer's live profile entitlement — the payments
// webhook is intentionally untouched.

const VIBES_TRIAL_CAP = 1000;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'admin_required' }, { status: 403 });

    const claims = await base44.asServiceRole.entities.TrialClaim.filter({ source: 'vibes1000' }, '-claimed_at', 1000);
    const list = claims || [];

    const userIds = [...new Set(list.map((c: any) => c.user_id).filter(Boolean))] as string[];
    const profiles = userIds.length
      ? await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: { $in: userIds } }, '-created_date', 1000)
      : [];
    const profileByUser = new Map<string, any>();
    for (const p of profiles || []) {
      if (!profileByUser.has(p.created_by_id)) profileByUser.set(p.created_by_id, p);
    }

    // Lazy conversion backfill.
    const toUpdate: any[] = [];
    for (const claim of list) {
      const p = profileByUser.get(claim.user_id);
      if (hasPaidEntitlement(p) && !claim.converted) {
        toUpdate.push({ id: claim.id, converted: true, converted_at: new Date().toISOString(), status: 'converted' });
      }
    }
    if (toUpdate.length) await base44.asServiceRole.entities.TrialClaim.bulkUpdate(toUpdate);
    const updatedIds = new Set(toUpdate.map((u) => u.id));

    const rows = list.map((c: any) => {
      const p = profileByUser.get(c.user_id);
      return {
        id: c.id,
        username: p?.username || null,
        display_name: p?.display_name || null,
        claimed_at: c.claimed_at,
        expires_at: c.expires_at,
        status: updatedIds.has(c.id) ? 'converted' : c.status,
        converted: updatedIds.has(c.id) || !!c.converted,
        converted_at: updatedIds.has(c.id) ? toUpdate.find((u) => u.id === c.id)?.converted_at : c.converted_at || null,
      };
    });

    return Response.json({
      total_claims: rows.length,
      spots_left: Math.max(0, VIBES_TRIAL_CAP - rows.length),
      converted_count: rows.filter((r) => r.converted).length,
      claims: rows,
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}