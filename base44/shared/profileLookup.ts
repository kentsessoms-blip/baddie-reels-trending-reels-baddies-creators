import { pickCanonicalProfile, authoredByProfileOwner } from './profileAccess.ts';

// Resolves a public username to exactly one profile: the oldest profile in
// this organization (see pickCanonicalProfile).
export async function findProfileByUsername(base44: any, username: string): Promise<any | null> {
  if (!username) return null;
  const rows = await base44.asServiceRole.entities.BaddieProfile.filter({ username }, 'created_date', 10);
  return pickCanonicalProfile(rows);
}

// Drops links written by anyone other than the profile owner or an admin.
export async function keepProfileAuthored(base44: any, profile: any, records: any[]): Promise<any[]> {
  const list = records || [];
  if (list.every((r) => r?.created_by_id && r.created_by_id === profile?.created_by_id)) return list;
  const admins = await base44.asServiceRole.entities.User.filter({ role: 'admin' });
  const trusted = new Set<string>((admins || []).map((u: any) => u.id));
  return list.filter((r) => authoredByProfileOwner(r, profile, trusted));
}