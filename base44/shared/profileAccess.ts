// Pure access decisions for private profiles and protected links.
// Kept free of runtime imports so they can be regression-tested in plain Node.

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
  const visibility = profileVisibility(profile);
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