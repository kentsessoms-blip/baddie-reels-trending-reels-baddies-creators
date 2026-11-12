// Safe visitor projections for BaddieProfile and BaddieLink.
//
// These are the ONLY fields a visitor (including an approved-email viewer) may
// receive. Owner-only, security, billing and contact fields are stripped at
// the data boundary — never sent to the browser, regardless of what the UI
// chooses to render. Hiding a field in the UI is not security.
//
// Owner and admin reads go through the SDK directly (RLS allows their own
// records); they do not use these projections.

// Fields a visitor may see on a public (or approved-email) profile.
// Excludes: profile_password, approved_emails, phone_number, email_button,
// phone_button, text_button, stripe_customer_id, stripe_subscription_id,
// subscription_status, membership_comped, is_pro (use entitlement overlay),
// age_restriction_status, requires_verified_age (only in minimal gate).
const VISITOR_PROFILE_FIELDS = [
  "id",
  "username",
  "display_name",
  "bio",
  "photo_url",
  "cover_url",
  "location",
  "occupation",
  "website",
  "theme_color",
  "background_url",
  "background_type",
  "background_color",
  "gradient",
  "button_style",
  "button_bg_color",
  "button_text_color",
  "button_radius",
  "button_border",
  "avatar_border",
  "avatar_border_color",
  "cover_overlay",
  "cover_overlay_color",
  "cover_overlay_strength",
  "link_spacing",
  "font",
  "layout_mode",
  "animation",
  "theme_preset",
  "dark_mode",
  "smart_links",
  "show_contact_form",
  "gallery",
  "video_url",
  "music_url",
  "store_url",
  "tip_url",
  "featured_link_id",
  "verified",
  "visibility",
  "is_age_restricted",
  "age_restriction_reason",
  "adults_only",
  "allow_search_indexing",
  "created_by_id",
  "created_date",
  "organization_id",
];

// Fields a visitor may see on a link.
// Excludes: access_password, subscriber_emails (security-gated access control).
const VISITOR_LINK_FIELDS = [
  "id",
  "profile_id",
  "category",
  "label",
  "subtitle",
  "url",
  "icon",
  "custom_image",
  "background_image",
  "button_style",
  "featured",
  "is_live",
  "is_18_plus",
  "enabled",
  "access_level",
  "promo_headline",
  "promo_supporting_line",
  "promo_button_label",
  "promo_button_action",
  "promo_button_url",
  // Reel entries (Baddie Reels, Phase 1 — embed-first). The platform, video id,
  // embed URL and thumbnail are all server-derived; the review note and the
  // reviewer are deliberately NOT exposed to visitors.
  "reel_platform",
  "reel_video_id",
  "reel_embed_url",
  "reel_thumbnail",
  "reel_status",
  "reel_pinned",
  "order",
  "created_date",
];

import { publicMemberLocation } from './memberLocation.ts';
export function safeProfileProjection(profile: any, entitlementOverlay?: any): any {
  if (!profile) return null;
  const out: Record<string, any> = {};
  for (const key of VISITOR_PROFILE_FIELDS) {
    if (key in profile) out[key] = profile[key];
  }
  if (profile.country_code) Object.assign(out, publicMemberLocation(profile));
  // Entitlement overlay (never persists billing fields; display-only).
  if (entitlementOverlay) {
    out.entitlement_source = entitlementOverlay.source;
    out.entitlement_plan = entitlementOverlay.plan;
    if (entitlementOverlay.premium) out.is_pro = true;
  }
  return out;
}

export function safeLinkProjection(link: any): any {
  if (!link) return null;
  const out: Record<string, any> = {};
  for (const key of VISITOR_LINK_FIELDS) {
    if (key in link) out[key] = link[key];
  }
  // Password / subscriber links: the destination is withheld until the server
  // unlocks it (unlockProtectedLink). The visitor only learns that it is locked.
  if (link.access_level && link.access_level !== "public") {
    delete out.url;
    delete out.promo_button_url;
    out.locked = true;
  }
  // Never expose access_password or subscriber_emails to visitors.
  // access_level is kept so the UI knows a link is gated, but the secret is not.
  return out;
}

export function safeLinksProjection(links: any[] | null): any[] {
  return (links || []).map(safeLinkProjection).filter(Boolean);
}

// Creator portfolio projects shown on a profile. Only visible projects that
// carry a real image are projected, so a card never renders an empty frame.
// The owner id and the profile id stay server-side.
const VISITOR_PORTFOLIO_FIELDS = [
  "id",
  "title",
  "category",
  "description",
  "image_url",
  "link_url",
  "project_date",
  "created_date",
];

export function safePortfolioProjection(items: any[] | null): any[] {
  return (items || [])
    .filter((item) => item && item.visible !== false && item.image_url)
    .map((item) => {
      const out: Record<string, any> = {};
      for (const key of VISITOR_PORTFOLIO_FIELDS) {
        if (key in item) out[key] = item[key];
      }
      return out;
    });
}

// Minimal identity for gated (private/paused/age-restricted) responses.
// Never includes bio, photo, links, password, or contact data.
export function minimalProfileProjection(profile: any): any {
  if (!profile) return null;
  return {
    id: profile.id,
    username: profile.username,
    display_name: profile.display_name,
    visibility: profile.visibility || (profile.is_private ? "private" : "public"),
    is_age_restricted: !!profile.is_age_restricted,
    requires_verified_age: !!profile.requires_verified_age,
    theme_color: profile.theme_color,
  };
}