// BaddieLink social-link cap policy — Kent's rule, server-side only.
//
// During an active 14-day Premium trial: unlimited social links.
// After trial expiry on Free: 5 active social links (category "social" only).
// Excess social links stay saved and editable in the owner's dashboard but
// are hidden from all public/profile/card/QR outputs. Records are never
// deleted and URLs are never rewritten. The owner chooses which 5 are active
// by reordering; the deterministic default is the first 5 in owner-defined
// order.
//
// User visibility (the `enabled` field) is tracked separately from entitlement
// visibility. A manually hidden link (enabled=false) stays hidden even after
// upgrade. An entitlement-hidden link (beyond cap) reactivates on upgrade.
//
// This cap is narrowly scoped to the "social" category. It does not apply to
// promo, contact, creator, beauty, money, music, content, professional, or
// profile categories without explicit owner authorization.

import { restrictLinksForEntitlement } from "./premiumTrial.ts";

export const FREE_SOCIAL_LINK_CAP = 5;
export const SOCIAL_CATEGORY = "social";
export const UPGRADE_CTA = "Upgrade to Premium to reactivate all your links.";

// Returns the set of social link IDs that are entitlement-hidden (beyond cap)
// for a non-premium owner. Premium/trial owners return an empty set.
export function entitlementHiddenSocialIds(links: any[] | null, entitlement: any): Set<string> {
  if (entitlement?.premium) return new Set();
  const sorted = [...(links || [])].sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));
  const socialEnabled = sorted.filter((l: any) => l.category === SOCIAL_CATEGORY && l.enabled !== false);
  return new Set(socialEnabled.slice(FREE_SOCIAL_LINK_CAP).map((l: any) => l.id));
}

// Public output filter: removes entitlement-hidden social links AND manually
// disabled links, then chains the existing promo/subtitle restriction, and
// finally strips security fields (access_password, subscriber_emails) so they
// are never sent to a visitor. This is the single function every public/card/QR
// read path must call.
export function restrictLinksForPublicOutput(links: any[] | null, entitlement: any): any[] {
  const list = links || [];
  // Manual visibility: respect enabled=false for everyone (owner and visitor).
  const visible = list.filter((l: any) => l.enabled !== false);
  let result: any[];
  if (entitlement?.premium) {
    result = restrictLinksForEntitlement(visible, entitlement);
  } else {
    // Non-premium: cap social links to first 5 by owner-defined order.
    const hiddenIds = entitlementHiddenSocialIds(visible, entitlement);
    const capped = visible.filter((l: any) => !hiddenIds.has(l.id));
    result = restrictLinksForEntitlement(capped, entitlement);
  }
  // Strip security fields from every link before returning. access_level is
  // kept so the UI knows a link is gated, but the secret and subscriber list
  // are never exposed to visitors.
  return result.map((l: any) => {
    const safe = { ...l };
    delete safe.access_password;
    delete safe.subscriber_emails;
    return safe;
  });
}

// Dashboard helper: count active (enabled, within cap) social links.
export function activeSocialCount(links: any[] | null, entitlement: any): number {
  const list = (links || []).filter((l: any) => l.category === SOCIAL_CATEGORY && l.enabled !== false);
  if (entitlement?.premium) return list.length;
  return Math.min(list.length, FREE_SOCIAL_LINK_CAP);
}