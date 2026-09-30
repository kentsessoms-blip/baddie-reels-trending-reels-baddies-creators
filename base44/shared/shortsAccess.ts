// Baddie Shorts access + safety gates — server-side only.
//
// These checks run inside every Shorts backend function. They are the real
// gate: the UI only reflects what this module decides.
//
// Age assurance: a self-attested "I am 18" click or an unverified date of birth
// is NOT adult verification and never appears in this module. Eligibility today
// comes from an admin-approved ShortsAdultAssurance record or the admin-managed
// ShortsTester allowlist (authorized eligible test accounts). Until an approved
// provider is integrated, general public launch stays disabled.
//
// Teen isolation: any account flagged as a teen account is denied discovery,
// upload, playback and interaction at the API level — not by hiding UI.

import { SHORTS_ORG_ID } from "./shortsConfig.ts";

const TEEN_FLAGS = ["is_teen", "teen_tap", "teen_account", "teen_mode"];

export function isTeenAccount(user: any): boolean {
  const data = user?.data || {};
  if (String(data.account_type || "").toLowerCase() === "teen") return true;
  return TEEN_FLAGS.some((key) => data[key] === true);
}

export async function getActiveRestrictions(base44: any, userId: string): Promise<string[]> {
  if (!userId) return [];
  const rows = await base44.asServiceRole.entities.UserRestriction.filter(
    { user_id: userId, active: true },
    "-created_date",
    100
  );
  const now = Date.now();
  return rows
    .filter((r: any) => !r.expires_at || new Date(r.expires_at).getTime() > now)
    .map((r: any) => r.type);
}

export async function isAdultAssured(base44: any, userId: string): Promise<{ assured: boolean; method: string | null }> {
  const rows = await base44.asServiceRole.entities.ShortsAdultAssurance.filter(
    { user_id: userId, status: "approved" },
    "-created_date",
    5
  );
  const valid = rows.find((r: any) => !r.expires_at || new Date(r.expires_at).getTime() > Date.now());
  return { assured: !!valid, method: valid?.method || null };
}

/** Authorized eligible test account (admin-verified adult, added by an admin). */
export async function isShortsTester(base44: any, userId: string): Promise<boolean> {
  const rows = await base44.asServiceRole.entities.ShortsTester.filter(
    { user_id: userId, enabled: true },
    "-created_date",
    5
  );
  return rows.some((r: any) => r.adult_assured === true);
}

export type Entitlement = {
  allowed: boolean;
  reason: string | null;
  canUpload: boolean;
  canComment: boolean;
  isAdmin: boolean;
  isTester: boolean;
  adultAssured: boolean;
  restrictions: string[];
  teenBlocked: boolean;
};

/** Single source of truth for "may this account use Baddie Shorts at all". */
export async function getShortsEntitlement(base44: any, user: any, config: any): Promise<Entitlement> {
  const deny = (reason: string, extra: Partial<Entitlement> = {}): Entitlement => ({
    allowed: false,
    reason,
    canUpload: false,
    canComment: false,
    isAdmin: user?.role === "admin",
    isTester: false,
    adultAssured: false,
    restrictions: [],
    teenBlocked: false,
    ...extra,
  });

  if (!user?.id) return deny("not_signed_in");

  if (config?.teen_environment_isolation !== false && isTeenAccount(user)) {
    return deny("teen_environment_blocked", { teenBlocked: true });
  }

  const restrictions = await getActiveRestrictions(base44, user.id);
  if (restrictions.includes("permanent_ban")) return deny("account_banned", { restrictions });
  if (restrictions.includes("temp_suspension")) return deny("account_suspended", { restrictions });

  if (!config?.shorts_enabled) return deny("shorts_disabled", { restrictions });

  const isAdmin = user.role === "admin";
  const tester = isAdmin ? true : await isShortsTester(base44, user.id);
  const assurance = await isAdultAssured(base44, user.id);

  const base = {
    isAdmin,
    isTester: tester,
    adultAssured: assurance.assured,
    restrictions,
    teenBlocked: false,
  };

  if (config.age_assurance_required && !isAdmin && !tester && !assurance.assured) {
    return deny("age_assurance_required", base);
  }
  if (!config.public_launch_enabled && !isAdmin && !tester) {
    return deny("limited_testing", base);
  }

  return {
    allowed: true,
    reason: null,
    canUpload: !!config.uploads_enabled && !restrictions.includes("disable_uploading"),
    canComment: !restrictions.includes("disable_commenting"),
    ...base,
  };
}

export function entitlementView(entitlement: Entitlement) {
  return {
    allowed: entitlement.allowed,
    reason: entitlement.reason,
    can_upload: entitlement.canUpload,
    can_comment: entitlement.canComment,
    is_admin: entitlement.isAdmin,
    is_tester: entitlement.isTester,
    adult_assured: entitlement.adultAssured,
    restrictions: entitlement.restrictions,
    teen_blocked: entitlement.teenBlocked,
    organization_id: SHORTS_ORG_ID,
  };
}

export const RESTRICTION_LABELS: Record<string, string> = {
  warn: "Warning",
  temp_suspension: "Temporary suspension",
  permanent_ban: "Permanent ban",
  disable_uploading: "Uploading disabled",
  disable_commenting: "Commenting disabled",
};