// Shared wallet utilities — server-side only.
// Used by createAppleWalletPass, createGoogleWalletPass, and refreshWalletPass.

export const ALLOWED_HOSTS = ["baddielink.me", "baddie.id", "baddie.cards"];
export const RATE_LIMIT_SECONDS = 30;
// Premium is the only paid tier now; the retired values stay recognized so a
// legacy or renewing subscription never loses wallet-pass access.
export const ENTITLED_PLANS = ["premium", "basic", "pro", "vip"];
export const ACTIVE_STATUSES = ["active", "trialing"];

export function sanitizeUsername(raw: string): string | null {
  if (!raw) return null;
  const cleaned = raw.toLowerCase().replace(/[^a-z0-9_]/g, "");
  if (cleaned.length < 2 || cleaned.length > 30) return null;
  return cleaned;
}

export { canonicalProfileUrl } from "./profileUrls.ts";

export function checkEntitlement(profile: any): { entitled: boolean; reason?: string; plan?: string } {
  const plan = profile.subscription_plan;
  const status = profile.subscription_status;
  if (!ENTITLED_PLANS.includes(plan)) {
    return { entitled: false, reason: "Upgrade to Premium to unlock wallet passes.", plan };
  }
  if (status && !ACTIVE_STATUSES.includes(status)) {
    return { entitled: false, reason: `Your subscription is ${status}. Reactivate to access wallet passes.`, plan };
  }
  return { entitled: true, plan };
}

export function checkProfileShareable(profile: any): { shareable: boolean; reason?: string } {
  if (profile.visibility === "private") {
    return { shareable: false, reason: "Private profiles cannot generate wallet passes. Set your profile to public to share." };
  }
  if (profile.visibility === "paused") {
    return { shareable: false, reason: "Paused profiles cannot generate wallet passes." };
  }
  return { shareable: true };
}

export function checkProfileData(profile: any): { valid: boolean; reason?: string } {
  if (!profile.display_name || profile.display_name.trim().length < 1) {
    return { valid: false, reason: "Display name is required for wallet passes." };
  }
  if (!sanitizeUsername(profile.username)) {
    return { valid: false, reason: "A valid username is required for wallet passes." };
  }
  return { valid: true };
}

export function profileVersionHash(profile: any): string {
  const str = JSON.stringify({
    display_name: profile.display_name,
    username: profile.username,
    photo_url: profile.photo_url || ""
  });
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
    hash &= hash;
  }
  return "v1_" + (hash >>> 0).toString(36);
}

export function checkRateLimit(existingPass: any, now: number): { allowed: boolean; reason?: string } {
  if (!existingPass?.updated_at) return { allowed: true };
  const lastMs = new Date(existingPass.updated_at).getTime();
  if (isNaN(lastMs)) return { allowed: true };
  const elapsed = (now - lastMs) / 1000;
  if (elapsed < RATE_LIMIT_SECONDS) {
    return { allowed: false, reason: `Please wait ${Math.ceil(RATE_LIMIT_SECONDS - elapsed)}s before regenerating.` };
  }
  return { allowed: true };
}

export function auditEntry(action: string, detail: string) {
  return { timestamp: new Date().toISOString(), action, detail };
}

export function planLabel(plan: string): string {
  // basic/pro/vip are the retired ladder: those members are Premium now, so they
  // must never be labelled with a plan that is no longer sold.
  const labels: Record<string, string> = {
    premium: "Premium",
    basic: "Premium",
    pro: "Premium",
    vip: "Premium",
    free: "Free"
  };
  return labels[plan] || "Baddie Member";
}