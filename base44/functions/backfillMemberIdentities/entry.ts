import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { getOrCreateMemberIdentity } from '../../shared/memberIdentity.ts';

const arr = (r: any): any[] => Array.isArray(r) ? r : (r?.items ?? []);

// Admin-only additive migration: assigns a personal ID number (member_number)
// + canonical QR token to every existing user who doesn't already have one.
// Idempotent, collision-safe and additive only — usernames, profile URLs and
// every existing relationship are left untouched. New members are stamped when
// their profile is created; this covers the accounts that came before.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user || user.role !== 'admin') return Response.json({ error: 'Admin only.' }, { status: 403 });
    const sr = base44.asServiceRole;

    // User does not support the options/cursor form, so this reads with the
    // positional form — the same one the admin members list uses.
    const users = arr(await sr.entities.User.filter({}, '-created_date', 500));
    const existing = arr(await sr.entities.MemberIdentity.filter({}, '-created_date', 2000));
    const stamped = new Set(existing.filter((i: any) => i.member_id).map((i: any) => i.user_id).filter(Boolean));

    let created = 0, skipped = 0, errors = 0;
    for (const u of users) {
      if (stamped.has(u.id)) { skipped++; continue; }
      try {
        const profiles = arr(await sr.entities.BaddieProfile.filter({ created_by_id: u.id }, { limit: 1 }));
        await getOrCreateMemberIdentity(sr, u.id, profiles[0]?.id || '');
        created++;
      } catch (error) {
        errors++;
        console.error('Personal ID assignment failed for user', u.id, error);
      }
    }
    return Response.json({ created, skipped, errors, total: users.length });
  } catch (error: any) {
    console.error('Personal ID backfill failed:', error);
    return Response.json({ error: 'Backfill failed.' }, { status: 500 });
  }
}