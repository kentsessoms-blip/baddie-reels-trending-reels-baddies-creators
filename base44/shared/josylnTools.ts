// Josyln — member-facing tool logic (server-side only).
//
// Every tool here is READ-ONLY with respect to the member's account: it gathers
// narrowly-scoped facts for the member's own records so the assistant can report
// real evidence instead of guessing. Nothing in this file writes, publishes,
// enables discovery, reveals a location, spends money or sends a message.

import { entitlementFor, findProfileForUser } from "./premiumTrial.ts";
import { effectiveLocationVisibility, ORGANIZATION_ID } from "./showcase.ts";
import { JOSYLN_NAME, sanitizeText, BUILT_IN_FACTS } from "./josyln.ts";

// ---------------------------------------------------------------------------
// Account diagnostics — verified values only, reported as evidence
// ---------------------------------------------------------------------------
export async function gatherAccountFacts(base44: any, opts: { userId: string; entitlement: any; profile: any }) {
  const { userId } = opts;
  const entitlement = opts.entitlement || await entitlementFor(base44, { userId });
  const profile = opts.profile || await findProfileForUser(base44, userId);

  let showcase = null;
  try {
    const rows = await base44.asServiceRole.entities.ShowcaseProfile.filter(
      { user_id: String(userId), organization_id: ORGANIZATION_ID },
      "-updated_date",
      1
    );
    showcase = (rows || [])[0] || null;
  } catch {
    showcase = null;
  }

  let linksCount = null;
  if (profile) {
    try {
      linksCount = await base44.asServiceRole.entities.BaddieLink.count({ profile_id: profile.id });
    } catch {
      linksCount = null; // reported as unknown rather than guessed
    }
  }

  return {
    plan_label: entitlement?.plan_label || "Free",
    premium: entitlement?.premium === true,
    entitlement_source: entitlement?.source || "free",
    trial_status: entitlement?.trial?.status || null,
    trial_days_left: typeof entitlement?.trial?.days_left === "number" ? entitlement.trial.days_left : null,
    has_profile: !!profile,
    username: profile?.username || null,
    display_name: profile?.display_name || null,
    profile_visibility: profile ? (profile.visibility || (profile.is_private ? "private" : "public")) : null,
    bio_length: profile?.bio ? String(profile.bio).length : 0,
    verified_badge: profile?.verified === true,
    links_count: linksCount,
    discovery_opt_in: showcase?.discovery_opt_in === true,
    showcase_status: showcase?.showcase_status || null,
    location_visibility: showcase ? effectiveLocationVisibility(showcase) : "private",
    membership_comped: profile?.membership_comped === true,
  };
}

const VISIBILITY_TEXT: Record<string, string> = {
  private: "hidden (private — used for nothing public)",
  country: "country only (your city is never shown)",
  city: "city and country shown",
};

export function diagnosticsReply(facts: any) {
  const lines: string[] = [];
  lines.push(`Here is what your account actually shows right now, ${facts.display_name ? facts.display_name.split(" ")[0] : "member"}:`);
  lines.push(`• Plan: ${facts.plan_label}${facts.premium ? "" : " (no paid plan on the account)"}`);
  if (facts.trial_status === "active") lines.push(`• Premium trial: active, ${facts.trial_days_left} day(s) left`);
  else if (facts.trial_status === "expired") lines.push("• Premium trial: ended — the account is on Free unless you upgrade");
  else lines.push("• Premium trial: not started");
  if (!facts.has_profile) {
    lines.push("• Profile: none yet, so your setup continues in onboarding");
  } else {
    lines.push(`• Profile: @${facts.username} — visibility ${facts.profile_visibility}`);
    lines.push(`• Bio: ${facts.bio_length ? `${facts.bio_length} characters saved` : "empty"}`);
    lines.push(`• Links: ${facts.links_count === null ? "couldn't be counted just now" : facts.links_count}`);
  }
  lines.push(`• Discovery (getting featured): ${facts.discovery_opt_in ? "you opted in" : "not opted in — off"}; review status: ${facts.showcase_status || "not submitted"}`);
  lines.push(`• Location sharing: ${VISIBILITY_TEXT[facts.location_visibility] || "hidden (private)"}`);
  lines.push(`• Verification badge: ${facts.verified_badge ? "set" : "not set (verification needs review, it is never bought)"}`);
  lines.push("");
  lines.push("Nothing was changed by asking. If any of this looks wrong, I can pass it to a person through support.");
  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Draft inputs — the minimum the writer needs, from the member's own records
// ---------------------------------------------------------------------------
export async function gatherDraftInputs(base44: any, opts: { profile: any; message: string }) {
  const { profile } = opts;
  if (!profile) return { has_profile: false };
  let links: any[] = [];
  try {
    links = await base44.asServiceRole.entities.BaddieLink.filter({ profile_id: profile.id }, "order", 20);
  } catch {
    links = [];
  }
  let categories: string[] = [];
  try {
    const rows = await base44.asServiceRole.entities.ShowcaseProfile.filter({ profile_id: profile.id }, "-updated_date", 1);
    categories = Array.isArray((rows || [])[0]?.categories) ? rows[0].categories : [];
  } catch {
    categories = [];
  }
  return {
    has_profile: true,
    display_name: profile.display_name || "",
    current_bio: sanitizeText(profile.bio, 600),
    occupation: profile.occupation || "",
    // Labels only: the assistant never needs the private parts of a URL.
    link_labels: links.map((l: any) => sanitizeText(l.label, 40)).filter(Boolean).slice(0, 12),
    categories: categories.slice(0, 6),
    profile_url: profile.username ? `baddielink.me/${profile.username}` : "",
  };
}

// Per-tool instruction text. Deterministic: the model never chooses the tool.
export function salesConciergeReply() {
  return [
    "Here's what BaddieLink offers:",
    "• Free — your link-in-bio profile, QR sharing, and the basics.",
    "• Premium — $10/month: AI bio, headline and link-title writer, BaddieVibes captions and content ideas, analytics coach, and a profile receptionist that captures visitor leads for you.",
    "• VIP — $19.99/month: everything in Premium, plus priority features.",
    "• 14-day Premium trial — no card needed, start it from your dashboard.",
    "• First 1000 offer — 30 days of BaddieVibes access for early creators.",
    "",
    "See the Pricing page for the full breakdown, and manage your plan in the Billing tab of your dashboard.",
  ].join("\n");
}

export async function gatherAnalyticsFacts(base44: any, opts: { userId: string; profile: any }) {
  const { userId, profile } = opts;
  if (!profile) return { has_profile: false };
  let profileViews: number | null = null;
  let linkClicks: number | null = null;
  let vibesViews: number | null = null;
  let vibesLikes: number | null = null;
  let linksCount: number | null = null;
  try { profileViews = await base44.asServiceRole.entities.ProfileVisit.count({ profile_id: profile.id }); } catch { profileViews = null; }
  try { linkClicks = await base44.asServiceRole.entities.LinkClick.count({ profile_id: profile.id }); } catch { linkClicks = null; }
  try { linksCount = await base44.asServiceRole.entities.BaddieLink.count({ profile_id: profile.id, category: { $ne: "reel" } }); } catch { linksCount = null; }
  try {
    vibesViews = await base44.asServiceRole.entities.ShortViewEvent.count({ short_creator_user_id: String(userId), event_type: "play" });
  } catch { vibesViews = null; }
  try {
    const reels = await base44.asServiceRole.entities.BaddieLink.filter({ profile_id: profile.id, category: "reel" }, "-created_date", 50);
    const reelIds = (reels || []).map((r: any) => r.id);
    if (reelIds.length) {
      const eng: any = await base44.asServiceRole.entities.VibeEngagement.aggregate({ query: { vibe_id: { $in: reelIds }, status: "active" }, groupBy: "type" });
      vibesLikes = Number((eng?.rows || []).find((r: any) => r.type === "like")?.count || 0);
    } else { vibesLikes = 0; }
  } catch { vibesLikes = null; }
  return {
    has_profile: true,
    username: profile.username || "",
    display_name: profile.display_name || "",
    profile_views: profileViews,
    link_clicks: linkClicks,
    vibes_views: vibesViews,
    vibes_likes: vibesLikes,
    links_count: linksCount,
  };
}

export function taskInstruction(toolId: string) {
  const map: Record<string, string> = {
    product_guidance:
      "Answer the member's question using APPROVED FACTS and VERIFIED_APP_FACTS. If the answer is not there, say you do not have an approved answer yet and offer support. Never guess.",
    draft_bio:
      "Write ONE draft for this member from their profile data. If they asked for a bio: 200-700 characters, first person, plain language, no hashtags, at most one emoji. If they asked for a headline: one line under 80 characters. If they asked for link titles: 3-5 short label suggestions under 30 characters each. Use only the member data given. Respond with the draft text ONLY, no preamble or quotes.",
    draft_caption:
      "Write ONE social caption draft for this member: 2 to 4 short lines, at most 3 hashtags, warm and confident. Use only the member data given. Respond with the caption text ONLY.",
    content_ideas:
      "Generate 5 BaddieVibes content ideas for this member's niche based on their profile data (occupation, bio, categories, link labels). Each idea: a one-line concept plus a suggested angle. Numbered list. Advice only — the member films and posts. Respond with the list ONLY.",
    analytics_coach:
      "Using the member's stats in the data block, give plain-language insights: what's working, what's flat, and ONE specific suggested action. Under 200 words. No jargon. Be encouraging but honest. Respond with the insights ONLY.",
    suggest_links:
      "Give 4 to 8 short bullets suggesting how to group, order and label this member's own links for a visitor. Advice only — you cannot change anything, and say so in one closing line.",
    build_profile:
      "Walk the member through their existing setup steps in order (photo, bio, city, links, publish) using short numbered steps and naming which tab each step lives in. Offer to draft the bio next. Never say you have already done any step.",
    promote:
      "Give 4 to 6 concrete promotion ideas using only APPROVED FACTS: sharing their BaddieLink, the QR tools, an NFC tap, and post captions. Do not suggest search-engine indexing of privacy-gated profiles or any tactic that exposes hidden profile data.",
  };
  return map[toolId] || map.product_guidance;
}

export function guideOnlyControlReply() {
  return [
    "I can't switch that on for you, and I wouldn't — it's your call, not mine.",
    "Where the real control lives:",
    "• Discovery / Get Featured: dashboard → Get Featured tab. Opting in is a separate, explicit choice, and an admin still reviews before anything is shown.",
    "• Location sharing: dashboard → Edit Profile → location controls (or the city step during setup). You choose hidden, country only, or city and country.",
    "• Verification: dashboard, where a request goes to a human reviewer. Badges are never bought or granted in chat.",
    "Tell me which one you want to see and I'll explain exactly what it does before you decide.",
  ].join("\n");
}

// ---------------------------------------------------------------------------
// Guest help — curated answers, no provider call, no account data
// ---------------------------------------------------------------------------
const GUEST_TOPICS = [
  { id: "plans", re: /\b(plan|price|pricing|cost|how much|subscription|upgrade|free|paid|trial)\b/i },
  { id: "privacy", re: /\b(privacy|private|public|hide|discovery|featured|location|city|country|visible)\b/i },
  { id: "profile", re: /\b(profile|baddielink|link in bio|username|handle|create|sign ?up|register|account)\b/i },
  { id: "cards", re: /\b(card|nfc|tap|sticker|keychain|qr|order|ship)\b/i },
  { id: "support", re: /\b(support|help|human|contact|problem|refund)\b/i },
];

export function guestAnswer(opts: { message: string; knowledgeRows: any[] }) {
  const text = String(opts.message || "");
  const rows = opts.knowledgeRows || [];
  const topicIds = GUEST_TOPICS.filter((t) => t.re.test(text)).map((t) => t.id);

  const matched = rows.filter((row: any) => {
    const haystack = `${row?.key || ""} ${row?.title || ""} ${Array.isArray(row?.topics) ? row.topics.join(" ") : ""}`.toLowerCase();
    return topicIds.some((id) => haystack.includes(id)) || topicIds.some((id) => String(row?.key || "").toLowerCase().includes(id));
  });

  const body = matched.length
    ? matched.slice(0, 2).map((r: any) => String(r.body || "").trim()).join("\n\n")
    : topicIds.length
      ? BUILT_IN_FACTS.filter((f) => topicIds.some((id) => f.key.includes(id) || (id === "profile" && f.key.includes("plans"))))
        .map((f) => f.body)
        .join("\n\n")
      : "";

  if (body) {
    return {
      reply: [
        body,
        "",
        `That's the general answer. Sign in and I can help with your own profile, links and settings — I am an AI assistant (${JOSYLN_NAME}), and a person is always available through support for anything that needs one.`,
      ].join("\n"),
      matched: true,
    };
  }

  return {
    reply: [
      "I can give general answers about BaddieLink without an account: what the plans are, how profiles and privacy controls work, and how the cards and QR codes work.",
      "",
      "Anything about your own account needs you signed in — that's deliberate, so no one can ask me about your account from a shared device. You can also open a support ticket once you're signed in, and a person will pick it up.",
    ].join("\n"),
    matched: false,
  };
}

// ---------------------------------------------------------------------------
// Support handoff — a draft for the member to approve, never a silent send
// ---------------------------------------------------------------------------
export function supportSummaryFor(opts: { message: string; context: any; conversationId: string | null }) {
  const topic = sanitizeText(opts.message, 200);
  return [
    `Member approved this handoff from the ${JOSYLN_NAME} assistant.`,
    topic ? `Question: ${topic}` : "",
    `Where they were: ${opts.context.site_label} (${opts.context.path})`,
    opts.conversationId ? `Conversation reference: ${opts.conversationId}` : "",
  ].filter(Boolean).join("\n");
}