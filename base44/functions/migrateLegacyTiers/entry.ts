import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// One-time consolidation of the old tier ladder into the two-tier reality.
//
// Live pricing is Free and Premium ($10/mo) only. Every BaddieProfile still on a
// legacy paid value (basic / pro / vip) becomes Premium and keeps its paid access
// (is_pro true, so nothing that gates on the entitlement flag loses a perk).
// Free stays free. Idempotent: re-running finds nothing left to migrate.
//
// Nothing here touches payments: no Stripe call, no subscription change, and the
// payments webhook is untouched. Comped accounts (membership_comped) and live
// subscriptions (subscription_status) are left exactly as they are.
const LEGACY_TIERS = ['basic', 'pro', 'vip'];

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const dryRun = body?.dry_run === true;
    const sr = base44.asServiceRole;

    const migrated: any[] = [];
    const byTier: Record<string, number> = { basic: 0, pro: 0, vip: 0 };
    let scanned = 0;

    for (const tier of LEGACY_TIERS) {
      let cursor: any = undefined;
      let hasMore = true;
      while (hasMore) {
        const page = await sr.entities.BaddieProfile.filter(
          { subscription_plan: tier },
          { sort: '-created_date', limit: 200, cursor },
        );
        const items = page?.items || [];
        scanned += items.length;
        byTier[tier] += items.length;
        if (!dryRun) {
          for (const profile of items) {
            await sr.entities.BaddieProfile.update(profile.id, {
              subscription_plan: 'premium',
              is_pro: true,
            });
          }
        }
        migrated.push(...items.map((p: any) => ({ id: p.id, username: p.username || '', from: tier })));
        hasMore = !!page?.has_more;
        cursor = page?.next_cursor;
        if (!hasMore || !cursor) break;
      }
    }

    if (!dryRun && migrated.length) {
      await sr.entities.AdminAuditLog.create({
        action: 'migrate_legacy_tiers',
        actor_user_id: user.id,
        target_user_id: 'all',
        details: JSON.stringify({
          migrated: migrated.length,
          from: byTier,
          to: 'premium',
          entity: 'BaddieProfile',
        }),
        description: `Consolidated ${migrated.length} legacy tier record(s) into Premium`,
      }).catch(() => null);
    }

    return Response.json({
      ok: true,
      dry_run: dryRun,
      scanned,
      migrated_count: dryRun ? 0 : migrated.length,
      matched_count: migrated.length,
      from: byTier,
      to: 'premium',
      sample: migrated.slice(0, 10).map((m) => ({ username: m.username, from: m.from })),
    });
  } catch (error) {
    console.error('Tier migration failed', { message: error.message });
    return Response.json({ error: 'Migration failed' }, { status: 500 });
  }
}