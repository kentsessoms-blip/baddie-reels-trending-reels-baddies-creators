import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { getOrCreateMemberIdentity } from '../../shared/memberIdentity.ts';

const arr = (r: any): any[] => Array.isArray(r) ? r : (r?.items ?? []);

// Admin-only additive migration: assigns a member number + canonical QR
// token to every existing user who doesn't already have one. Does not alter
// usernames, profile URLs, or any existing relationship. Collision-safe.
// Lazy assignment (on first dashboard visit) is the default; this pre-seeds.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user || user.role !== 'admin') return Response.json({ error: 'Admin only.' }, { status: 403 });
    const sr = base44.asServiceRole;

    const users = await sr.entities.User.list({ limit: 500 }).then(arr);
    let created = 0, skipped = 0, errors = 0;
    for (const u of users) {
      try {
        const existing = await sr.entities.MemberIdentity.filter({ user_id: u.id }, { limit: 1 }).then(arr);
        if (existing.length) { skipped++; continue; }
        const profiles = await sr.entities.BaddieProfile.filter({ created_by_id: u.id }, { limit: 1 }).then(arr);
        await getOrCreateMemberIdentity(sr, u.id, profiles[0]?.id || '');
        created++;
      } catch {
        errors++;
      }
    }
    return Response.json({ created, skipped, errors, total: users.length });
  } catch (error) {
    return Response.json({ error: 'Backfill failed.' }, { status: 500 });
  }
}