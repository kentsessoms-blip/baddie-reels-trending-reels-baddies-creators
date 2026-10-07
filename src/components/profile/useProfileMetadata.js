import { useEffect } from "react";
import { profileUrl } from "@/lib/profileUrl";

// Central metadata owner for the /:username profile route.
// Keeps a single source of truth for document.title, Open Graph, Twitter and
// canonical/robots so no other route (e.g. an Africa landing page) can leak its
// title into a profile, and a profile can never leak another member's metadata.
//
// Profiles are NEVER indexed (members are not searchable). Share-visible
// (public, unlocked) profiles get member metadata built only from owner-approved
// public fields (display name, username, public avatar). Everything else
// (loading, not-found, paused, private, age-restricted) gets generic BaddieLink
// metadata with no identity leak.

const BASE_TITLE = "BaddieLink | Your Link. Your Look. Your World.";
const BASE_DESCRIPTION =
  "Free link in bio for creators. One profile for your socials, shop, bookings and contact. Free forever.";
const BASE_IMAGE =
  "https://media.base44.com/images/public/6ab041b4a106539f0880807e/5310c8b46_generated_image.png";
const BASE_URL = "https://www.baddielink.me/";
const BASE_ROBOTS = "index, follow, max-image-preview:large";
const PROFILE_ROBOTS = "noindex,nofollow,noarchive";

function upsertMeta(selector, key, value, content) {
  let tag = document.querySelector(selector);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(key, value);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

function upsertLink(selector, rel, href) {
  let link = document.querySelector(selector);
  if (!link) {
    link = document.createElement("link");
    link.rel = rel;
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

function applyGeneric() {
  document.title = BASE_TITLE;
  upsertMeta('meta[property="og:title"]', "property", "og:title", BASE_TITLE);
  upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", BASE_TITLE);
  upsertMeta('meta[property="og:description"]', "property", "og:description", BASE_DESCRIPTION);
  upsertMeta('meta[name="twitter:description"]', "name", "twitter:description", BASE_DESCRIPTION);
  upsertMeta('meta[property="og:image"]', "property", "og:image", BASE_IMAGE);
  upsertMeta('meta[name="twitter:image"]', "name", "twitter:image", BASE_IMAGE);
  upsertMeta('meta[property="og:url"]', "property", "og:url", BASE_URL);
  upsertLink('link[rel="canonical"]', "canonical", BASE_URL);
}

// Pure metadata builder — no DOM, so it is unit-testable.
// Returns only owner-approved, share-visible fields. Never includes bio,
// location, occupation, phone, email or gallery images.
export function buildProfileMeta(profile) {
  const title = `${profile.display_name || profile.username} (@${profile.username}) | BaddieLink`;
  const description = `${profile.display_name || profile.username} is on BaddieLink. See links, content, and more.`;
  const image = profile.photo_url || BASE_IMAGE;
  const url = profileUrl(profile.username);
  return { title, description, image, url, robots: PROFILE_ROBOTS };
}

function applyProfile(profile) {
  const { title, description, image, url } = buildProfileMeta(profile);
  document.title = title;
  upsertMeta('meta[property="og:title"]', "property", "og:title", title);
  upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
  upsertMeta('meta[property="og:description"]', "property", "og:description", description);
  upsertMeta('meta[name="twitter:description"]', "name", "twitter:description", description);
  upsertMeta('meta[property="og:image"]', "property", "og:image", image);
  upsertMeta('meta[name="twitter:image"]', "name", "twitter:image", image);
  upsertMeta('meta[property="og:url"]', "property", "og:url", url);
  upsertLink('link[rel="canonical"]', "canonical", url);
}

// status: "loading" | "notfound" | "restricted" | "ready"
export function useProfileMetadata({ profile, status, routeUsername }) {
  useEffect(() => {
    // Profiles are never searchable, even when share-visible.
    upsertMeta('meta[name="robots"]', "name", "robots", PROFILE_ROBOTS);

    // Only apply member metadata when share-visible AND the loaded profile
    // matches the current route — a late fetch from a previous username can
    // never overwrite a different route's metadata.
    const shareVisible =
      status === "ready" && profile && profile.username === routeUsername;
    if (shareVisible) {
      applyProfile(profile);
    } else {
      applyGeneric();
    }

    return () => {
      // Reset to base on unmount / route change so the next route never
      // inherits this profile's metadata.
      applyGeneric();
      upsertMeta('meta[name="robots"]', "name", "robots", BASE_ROBOTS);
    };
  }, [profile, status, routeUsername]);
}