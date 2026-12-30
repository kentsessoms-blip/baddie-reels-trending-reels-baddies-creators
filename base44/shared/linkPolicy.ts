// BaddieLink link visibility policy — server-side only.
//
// Every member gets unlimited links, on every plan. There is no social-link cap:
// a saved link is served to visitors as long as the owner has it enabled.
//
// User visibility (the `enabled` field) is the only thing that hides a link.
// Records are never deleted and URLs are never rewritten by this policy.
//
// Paid-only link features (promo cards + link subtitles) are still removed from
// the public payload for a non-premium owner by restrictLinksForEntitlement.

import { restrictLinksForEntitlement } from "./premiumTrial.ts";

export const SOCIAL_CATEGORY = "social";

// Public output filter: removes manually disabled links, chains the existing
// promo/subtitle restriction, and finally strips security fields
// (access_password, subscriber_emails) so they are never sent to a visitor.
// This is the single function every public/card/QR read path must call.
export function restrictLinksForPublicOutput(links: any[] | null, entitlement: any): any[] {
  const visible = (links || []).filter((l: any) => l.enabled !== false);
  const result = restrictLinksForEntitlement(visible, entitlement);
  return result.map((l: any) => {
    const safe = { ...l };
    delete safe.access_password;
    delete safe.subscriber_emails;
    return safe;
  });
}

// Dashboard helper: count active (enabled) social links.
export function activeSocialCount(links: any[] | null): number {
  return (links || []).filter((l: any) => l.category === SOCIAL_CATEGORY && l.enabled !== false).length;
}