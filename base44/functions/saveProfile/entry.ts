import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { entitlementFor, PREMIUM_THEME_PRESETS } from '../../shared/premiumTrial.ts';
import { sha256Hex } from '../../shared/competition.ts';
import { scheduleProblem } from '../../shared/profileSchedule.ts';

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
  "visibility", "schedule_enabled", "schedule_go_live_at", "schedule_hide_at", "approved_emails", "is_private", "profile_password", "show_contact_form",
  "gallery", "video_url", "music_url", "phone_number", "email_button", "phone_button", "text_button", "store_url", "tip_url", "featured_link_id",
  "is_age_restricted", "age_restriction_reason", "requires_verified_age", "adults_only",
  "allow_search_indexing",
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
    if (fields.username !== undefined && String(fields.username).trim().toLowerCase() !== profile.username) {
      const name = String(fields.username).trim().toLowerCase();
      const reserved = new Set(['pricing','dashboard','admin','login','register','forgot-password','reset-password','order','t','api','settings','account','billing','cards','analytics','help','support','about','terms','privacy','contact','blog','search','oauthconsent','home','www','baddie','baddietap','functions']);
      if (!/^[a-z0-9_]{2,30}$/.test(name) || reserved.has(name)) return Response.json({ error: 'Choose a different username.' }, { status: 400 });
      const taken = await base44.asServiceRole.entities.BaddieProfile.filter({ username: name });
      if (taken.some(p => p.id !== profileId)) return Response.json({ error: 'Username already taken.' }, { status: 409 });
      clean.username = name;
    }
    for (const [k, v] of Object.entries(fields)) {
      if (!EDITABLE.has(k)) continue; // strips verified + server-only fields
      if (k === 'gallery') {
        if (!Array.isArray(v) || v.length > 12 || v.some(url => typeof url !== 'string' || url.length > 500 || !/^https:\/\//.test(url))) return Response.json({ error: 'Gallery accepts up to 12 photos.' }, { status: 400 });
      }
      if (['video_url','music_url','store_url','tip_url'].includes(k) && v && (typeof v !== 'string' || v.length > 500 || !/^https:\/\//.test(v))) return Response.json({ error: 'Links must start with https://.' }, { status: 400 });
      clean[k] = k === "bio" ? sanitizeBio(v) : v;
    }
    // Scheduled visibility window. Validated server-side so a schedule can never
    // be stored in a state that leaves the profile stuck: an enabled schedule
    // needs at least one date, both dates must be real, and the go-live date must
    // come first. Dates are normalized to UTC; an empty string clears one, and a
    // disabled schedule is never blocked by dormant dates.
    if (['schedule_enabled', 'schedule_go_live_at', 'schedule_hide_at'].some((k) => clean[k] !== undefined)) {
      const next = { ...profile, ...clean };
      const enabled = next.schedule_enabled === true;
      const iso = (v: any) => {
        if (!v) return '';
        const time = new Date(String(v)).getTime();
        return Number.isFinite(time) ? new Date(time).toISOString() : null;
      };
      const goLive = iso(next.schedule_go_live_at);
      const hide = iso(next.schedule_hide_at);
      if (enabled && (scheduleProblem(next.schedule_go_live_at, next.schedule_hide_at) || goLive === null || hide === null)) {
        return Response.json({ error: 'Check your schedule: your go-live date must come before your hide date.' }, { status: 400 });
      }
      if (enabled && !goLive && !hide) {
        return Response.json({ error: 'Add a go-live date, a hide date, or both.' }, { status: 400 });
      }
      clean.schedule_enabled = enabled;
      clean.schedule_go_live_at = goLive || '';
      clean.schedule_hide_at = hide || '';
    }

    // Hash profile_password server-side before storing. Never store plaintext.
    // If the incoming value is already a 64-char hex hash (from a previous save
    // being round-tripped through the editor), skip re-hashing — it's unchanged.
    // If it's plaintext or empty, hash it (or clear it).
    if (clean.profile_password !== undefined) {
      const pw = String(clean.profile_password || "");
      const isHash = /^[0-9a-f]{64}$/i.test(pw);
      if (!pw) {
        clean.profile_password = "";
      } else if (!isHash) {
        const salt = `profile:${profileId}`;
        clean.profile_password = await sha256Hex(salt + ':' + pw);
      }
      // If isHash, leave it as-is (unchanged from previous save).
    }
    // Server-side premium enforcement on the profile write path: premium-only
    // theme presets are ignored unless the owner has an active entitlement
    // (purchased/comped plan, or a live server-timestamped Premium trial).
    // Nothing is deleted — the stored values simply keep their previous state.
    const entitlement = await entitlementFor(base44, { userId: profile.created_by_id, profile });
    if (!entitlement.premium && clean.theme_preset && PREMIUM_THEME_PRESETS.includes(clean.theme_preset)) {
      delete clean.theme_preset;
    }

    const updated = await base44.asServiceRole.entities.BaddieProfile.update(profileId, clean);

    // When age restriction is toggled, set admin review status and sync the
    // denormalized profile_is_age_restricted flag on every BaddieLink so link
    // reads stay gated at the data layer.
    if (clean.is_age_restricted !== undefined) {
      const statusUpdate: Record<string, any> = {};
      if (clean.is_age_restricted && (profile.age_restriction_status || 'none') === 'none') {
        statusUpdate.age_restriction_status = 'pending_review';
      }
      if (!clean.is_age_restricted) statusUpdate.age_restriction_status = 'none';
      if (Object.keys(statusUpdate).length) {
        await base44.asServiceRole.entities.BaddieProfile.update(profileId, statusUpdate);
        updated.age_restriction_status = statusUpdate.age_restriction_status;
      }
      await base44.asServiceRole.entities.BaddieLink.updateMany(
        { profile_id: profileId },
        { $set: { profile_is_age_restricted: !!clean.is_age_restricted } }
      );
    }

    return Response.json({ profile: updated });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}