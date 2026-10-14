// Money truth for paid plans — the single writer for plan transitions.
//
// Two providers can report a payment: Stripe (live today, see stripeWebhook)
// and the platform payments webhook (see payments-webhook). Both funnel through
// this module so a paying member is always written the same way, and an
// admin-granted (comped) membership is never overwritten by a provider event.
//
// The app's premium gates read is_pro (BaddieProfile, ThemeStudio, LinkManager),
// so every paid plan that includes Premium features must set it. The $10/month
// plan is 'premium' — an older Pro/VIP-only check missed it, which left paying
// members locked out of the very features they had just bought.
import { planLabel } from "./walletUtils.ts";

export const PRO_GRANTING_PLANS = ["premium", "pro", "vip"];

export function planGrantsPro(plan: any): boolean {
  return PRO_GRANTING_PLANS.includes(String(plan || "").toLowerCase());
}

export function planDisplayLabel(plan: any): string {
  return planLabel(String(plan || "premium"));
}

export function normalizeEmail(value: any): string {
  const email = String(value || "").trim().toLowerCase();
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? email : "";
}

export async function findUserByEmail(base44: any, email: string) {
  const normalized = normalizeEmail(email);
  if (!normalized) return null;
  const users = await base44.asServiceRole.entities.User.filter({ email: normalized });
  return (users || [])[0] || null;
}

export async function findProfileForUser(base44: any, userId: string) {
  if (!userId) return null;
  const rows = await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: String(userId) });
  return (rows || [])[0] || null;
}

// Provider events usually carry only an email: resolve it to the member's profile.
export async function findProfileByEmail(base44: any, email: string) {
  const user = await findUserByEmail(base44, email);
  if (!user) return { user: null, profile: null };
  return { user, profile: await findProfileForUser(base44, user.id) };
}

export async function findProfileByCustomerId(base44: any, customerId: string) {
  if (!customerId) return null;
  const rows = await base44.asServiceRole.entities.BaddieProfile.filter({ stripe_customer_id: String(customerId) });
  return (rows || [])[0] || null;
}

// Activate a paid plan and record when the paid term started.
export async function activatePaidPlan(base44: any, opts: {
  profile: any;
  plan: string;
  interval?: string | null;
  status?: string;
  startedAt?: string;
  customerId?: string;
  subscriptionId?: string;
}) {
  const profile = opts.profile;
  if (!profile) return { status: "no_matching_member" };
  // Never let a provider event overwrite an admin-granted membership.
  if (profile.membership_comped === true) return { status: "comped_membership_untouched" };

  const plan = String(opts.plan || "premium").toLowerCase();
  const patch: Record<string, any> = {
    subscription_plan: plan,
    subscription_status: opts.status || "active",
    is_pro: planGrantsPro(plan),
    // Kept from the first activation; a later renewal must not move the anniversary.
    subscription_started_at: opts.startedAt || profile.subscription_started_at || new Date().toISOString(),
  };
  if (opts.interval === "year") patch.subscription_interval = "yearly";
  else if (opts.interval === "month") patch.subscription_interval = "monthly";
  if (opts.customerId) patch.stripe_customer_id = String(opts.customerId);
  if (opts.subscriptionId) patch.stripe_subscription_id = String(opts.subscriptionId);

  await base44.asServiceRole.entities.BaddieProfile.update(profile.id, patch);
  return { status: "activated", plan, plan_label: planDisplayLabel(plan), started_at: patch.subscription_started_at };
}

// Cancel/end: back to Free. Links, their saved content, and every other profile
// field are deliberately untouched — the member keeps everything and simply
// loses Premium features until they upgrade again.
export async function endPaidPlan(base44: any, opts: { profile: any; status?: string; subscriptionId?: string }) {
  const profile = opts.profile;
  if (!profile) return { status: "no_matching_member" };
  if (profile.membership_comped === true) return { status: "comped_membership_untouched" };

  const patch: Record<string, any> = {
    subscription_plan: "free",
    is_pro: false,
    subscription_status: opts.status || "canceled",
  };
  if (opts.subscriptionId) patch.stripe_subscription_id = String(opts.subscriptionId);

  await base44.asServiceRole.entities.BaddieProfile.update(profile.id, patch);
  return { status: "downgraded_to_free", plan: "free", plan_label: planDisplayLabel("free") };
}