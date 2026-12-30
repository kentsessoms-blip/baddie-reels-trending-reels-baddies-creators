import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { normalizeMemberLocation } from '../../shared/memberLocation.ts';
import { getOrCreateMemberIdentity } from '../../shared/memberIdentity.ts';

// Single server-side entry point for BaddieProfile CREATION.
// - Auth enforced; one profile per user.
// - Username reserved-slug + format + uniqueness validated server-side (direct
//   entity create is admin-only, so this is the only create path).
// - Bio clamped; `verified` is forced false — never accepted from input and
//   never awarded by creation.
const BIO_MAX = 2000;
const DEFAULT_ORG = "baddietap";
const RESERVED = new Set([
  "login", "register", "dashboard", "order", "admin", "t", "u", "api", "functions",
  "forgotpassword", "resetpassword", "settings", "account", "help", "support",
  "about", "terms", "privacy", "search", "pricing", "cards", "analytics",
  "billing", "blog", "contact", "oauthconsent", "home", "www", "baddie", "baddietap",
]);

function sanitizeBio(v: any): string {
  if (v == null) return "";
  return String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, BIO_MAX);
}

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    const body = await req.json();
    const dateOfBirth = String(user?.data?.date_of_birth || user?.date_of_birth || "");
    const birthDate = new Date(`${dateOfBirth}T00:00:00`);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) age -= 1;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth) || Number.isNaN(birthDate.getTime()) || age < 18) {
      return Response.json({ error: "You must be at least 18 years old to create a profile" }, { status: 403 });
    }
    const username = String(body?.username || "").trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (username.length < 2) return Response.json({ error: "Username must be at least 2 characters" }, { status: 400 });
    if (username.length > 30) return Response.json({ error: "Username is too long" }, { status: 400 });
    if (RESERVED.has(username)) return Response.json({ error: "That username is reserved" }, { status: 400 });

    const existing = await base44.asServiceRole.entities.BaddieProfile.filter({ username });
    if (existing.length) return Response.json({ error: "That username is taken" }, { status: 409 });
    const mine = await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: user.id });
    if (mine.length) return Response.json({ error: "You already have a profile" }, { status: 409 });

    // User-scoped create so the platform stamps created_by_id = caller (required
    // for the owner to read their own profile via RLS). asServiceRole.create
    // would stamp the service account and break onboarding. Bio is clamped here;
    // the EnforceProfileBio workflow also clamps on every create as a backstop
    // against direct API creates.
    const created = await base44.entities.BaddieProfile.create({
      username,
      ...normalizeMemberLocation(user),
      display_name: String(body?.display_name || user.full_name || username).slice(0, 80),
      bio: sanitizeBio(body?.bio),
      theme_color: "#ec4899",
      visibility: "public",
      organization_id: DEFAULT_ORG,
      verified: false,
      subscription_plan: "free",
    });
    // Every member is stamped with their own personal ID number the moment
    // their profile exists: assigned once, collision-safe, never editable and
    // never a credential. A failure here must not block the profile itself.
    const identity = await getOrCreateMemberIdentity(base44.asServiceRole, user.id, created.id).catch(() => null);
    return Response.json({ profile: created, member_id: identity?.member_id || "", member_number: identity?.member_number || "" });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}