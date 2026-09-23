import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

// Admin-only migration: backfill organization_id on existing BaddieProfile
// records that lack it. Idempotent. Run once (dashboard) before enabling
// org-based RLS. Does not touch records that already have an org_id.
const DEFAULT_ORG = "baddietap";
const BATCH = 500;

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized", available: false }, { status: 401 });
    if (user.role !== "admin") return Response.json({ error: "Forbidden", available: false }, { status: 403 });

    let updated = 0;
    let scanned = 0;
    let cursor: string | null = null;
    let batch: any[];
    do {
      const query = cursor ? { id: { $gt: cursor } } : {};
      batch = await base44.asServiceRole.entities.BaddieProfile.filter(query, 'id', BATCH);
      for (const p of batch) {
        if (!p.organization_id) {
          await base44.asServiceRole.entities.BaddieProfile.update(p.id, { organization_id: DEFAULT_ORG });
          updated++;
        }
      }
      scanned += batch.length;
      cursor = batch.length === BATCH ? batch[batch.length - 1].id : null;
    } while (cursor);
    return Response.json({ scanned, updated, available: true });
  } catch (error) {
    return Response.json({ error: error.message, available: false }, { status: 500 });
  }
}