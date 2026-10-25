// Pure access decisions for private profiles and protected links.
// Kept free of runtime imports so they can be regression-tested in plain Node.

import { effectiveProfileVisibility } from "./profileSchedule.ts";

export type ProfileAccess = "owner" | "admin" | "paused" | "locked" | "open";

export function profileVisibility(profile: any): string {
  return profile?.visibility || (profile?.is_private ? "private" : "public");
}

// Decide what a viewer may receive for a profile.
//  - owner/admin: full (their own) data
//  - paused: nobody else
//  - locked: private profile and the viewer is neither approved nor holds a valid grant
//  - open: visitor projection only
export function decideAccess(input: { profile: any; viewer: any; grantOk: boolean }): ProfileAccess {
  const { profile, viewer, grantOk } = input;
  const isOwner = !!viewer?.id && !!profile?.created_by_id && viewer.id === profile.created_by_id;
  if (isOwner) return "owner";
  if (viewer?.role === "admin") return "admin";
  // A scheduled window is part of visibility: outside its dates the profile
  // reads exactly like a paused one.
  const visibility = effectiveProfileVisibility(profile);
  if (visibility === "paused") return "paused";
  const email = String(viewer?.email || "").toLowerCase();
  const approved = !!email && (profile?.approved_emails || []).some((e: string) => String(e).toLowerCase() === email);
  if (visibility === "private" && !approved && !grantOk) return "locked";
  return "open";
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  const n = Math.max(x.length, y.length);
  for (let i = 0; i < n; i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

export const DEFAULT_ORGANIZATION_ID = "baddietap";

// A profile is only served inside its own organization. Legacy records with
// no organization_id belong to the default organization.
export function profileOrgOk(profile: any, org: string = DEFAULT_ORGANIZATION_ID): boolean {
  return !!profile && (!profile.organization_id || profile.organization_id === org);
}

// Usernames are unique by contract, but a direct API create could plant a
// duplicate. The oldest in-organization profile always owns the handle, so a
// later duplicate can never take over an existing profile URL.
export function pickCanonicalProfile(profiles: any[] | null, org: string = DEFAULT_ORGANIZATION_ID): any | null {
  const inOrg = (profiles || []).filter((p) => profileOrgOk(p, org));
  inOrg.sort((a, b) =>
    String(a.created_date || "").localeCompare(String(b.created_date || "")) || String(a.id).localeCompare(String(b.id)));
  return inOrg[0] || null;
}

// Create RLS on links can only check WHO wrote a record, not whose profile_id
// it names. A record is shown on a profile only when the profile owner (or a
// trusted admin) wrote it.
export function authoredByProfileOwner(record: any, profile: any, trustedAuthorIds: Set<string> = new Set()): boolean {
  const author = record?.created_by_id;
  if (!author || !profile?.created_by_id) return false;
  return author === profile.created_by_id || trustedAuthorIds.has(author);
}

// Competition entries belong to the member recorded server-side in user_id.
export function entryOwnedBy(entry: any, userId: string): boolean {
  return !!entry && !!userId && entry.user_id === userId;
}

export function isLinkGated(link: any): boolean {
  return !!link?.access_level && link.access_level !== "public";
}

// Server-side check for password / subscriber links. An empty stored secret or
// an empty submitted value never unlocks anything.
export function checkLinkUnlock(link: any, input: { password?: string; viewerEmail?: string }): boolean {
  if (!isLinkGated(link)) return true;
  if (link.access_level === "password") {
    const stored = String(link.access_password || "");
    const given = String(input.password || "");
    if (!stored || !given) return false;
    return timingSafeEqualStr(stored, given);
  }
  if (link.access_level === "subscriber") {
    const email = String(input.viewerEmail || "").toLowerCase();
    if (!email) return false;
    return (link.subscriber_emails || []).some((e: string) => String(e).toLowerCase() === email);
  }
  return false;
}