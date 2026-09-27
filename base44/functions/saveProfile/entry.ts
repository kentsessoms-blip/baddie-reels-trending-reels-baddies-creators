import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

// Single server-side entry point for BaddieProfile UPDATES.
// - Auth + ownership enforced: caller must own the profile or be admin.
// - Bio is clamped to BIO_MAX and control characters stripped, so direct API
//   writes cannot evade the limit (BaddieProfile RLS update is admin-only;
//   this function writes via asServiceRole).
// - `verified` and every server-only field (stripe_*, subscription_*, username,
//   created_by_id, organization_id) are stripped from caller input — owners
//   can never self-verify or touch billing/identity fields.
const BIO_MAX = 2000;
const EDITABLE = new Set([
  "display_name", "bio", "photo_url", "cover_url", "location", "occupation", "website",
  "theme_color", "background_url", "background_type", "background_color", "gradient",
  "button_style", "button_bg_color", "button_text_color", "button_radius", "button_border",
  "avatar_border", "avatar_border_color", "cover_overlay", "cover_overlay_color", "cover_overlay_strength",
  "link_spacing", "font", "layout_mode", "animation", "theme_preset", "dark_mode", "smart_links",
  "visibility", "approved_emails", "is_private", "profile_password", "show_contact_form",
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
    const profileId = body?.profileId;
    const fields = body?.fields || {};
    if (!profileId) return Response.json({ error: "Missing profileId" }, { status: 400 });

    const profile = await base44.asServiceRole.entities.BaddieProfile.get(profileId);
    if (!profile) return Response.json({ error: "Profile not found" }, { status: 404 });
    if (profile.created_by_id !== user.id && user.role !== "admin") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const clean: Record<string, any> = {};
    for (const [k, v] of Object.entries(fields)) {
      if (!EDITABLE.has(k)) continue; // strips verified + server-only fields
      clean[k] = k === "bio" ? sanitizeBio(v) : v;
    }
    const updated = await base44.asServiceRole.entities.BaddieProfile.update(profileId, clean);
    return Response.json({ profile: updated });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}