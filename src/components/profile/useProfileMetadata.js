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

const BASE_TITLE = "BaddieLink | Free Link in Bio & Digital Profile for Creators";
const BASE_DESCRIPTION =
  "Create your free BaddieLink profile. Share social media, photos, videos, business links and more with one customizable link. Build your brand and get discovered.";
const BASE_IMAGE =
  "https://media.base44.com/images/public/6ab041b4a106539f0880807e/e3c48356e3f80aaa152ccf38f2130387_baddiereelslogo.png";
const BASE_URL = "https://baddie.id/";
const BASE_ROBOTS = "index, follow, max-image-preview:large";
// Fail-closed default: profiles are noindex until the member explicitly opts in.
// Even with opt-in, private/paused/age-restricted profiles stay noindex.
const PROFILE_ROBOTS = "noindex,nofollow,noarchive";
const PROFILE_INDEXABLE_ROBOTS = "index, follow, max-image-preview:large";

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

function applyProfile(profile, expanded = false) {
  const meta = buildProfileMeta(profile);
  const { title, description, image, url } = expanded ? { ...meta, title: meta.title.replace(/BaddieLink$/, "BaddiePage"), description: meta.description.replace("BaddieLink", "BaddiePage"), url: `${window.location.origin}${window.location.pathname}` } : meta;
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

// A profile is indexable only when ALL of these are true:
//   1. The member explicitly opted in (allow_search_indexing === true)
//   2. The profile is public (not private, not paused)
//   3. The profile is not age-restricted
//   4. The profile does not require verified age
// Everything else stays noindex — fail-closed by default.
function isProfileIndexable(profile) {
  if (!profile) return false;
  if (!profile.allow_search_indexing) return false;
  if (profile.visibility && profile.visibility !== "public") return false;
  if (profile.is_private) return false;
  if (profile.is_age_restricted) return false;
  if (profile.requires_verified_age) return false;
  return true;
}

// status: "loading" | "notfound" | "restricted" | "ready"
export function useProfileMetadata({ profile, status, routeUsername, expanded = false }) {
  useEffect(() => {
    // Only apply member metadata when share-visible AND the loaded profile
    // matches the current route — a late fetch from a previous username can
    // never overwrite a different route's metadata.
    const shareVisible =
      status === "ready" && profile && profile.username === routeUsername;

    if (shareVisible) {
      applyProfile(profile, expanded);
      // Honor the member's opt-in: indexable profiles get index,follow;
      // everything else (default, private, paused, age-restricted) stays noindex.
      const robots = isProfileIndexable(profile) ? PROFILE_INDEXABLE_ROBOTS : PROFILE_ROBOTS;
      upsertMeta('meta[name="robots"]', "name", "robots", robots);
    } else {
      applyGeneric();
      upsertMeta('meta[name="robots"]', "name", "robots", PROFILE_ROBOTS);
    }

    return () => {
      // Reset to base on unmount / route change so the next route never
      // inherits this profile's metadata.
      applyGeneric();
      upsertMeta('meta[name="robots"]', "name", "robots", BASE_ROBOTS);
    };
  }, [profile, status, routeUsername, expanded]);
}