// The one route a vibe takes to reach the public BaddieVibes feed.
//
// Shared by manageReels (a creator pressing "Send to BaddieVibes feed") and by
// publishScheduledVibes (a scheduled vibe reaching its chosen time), so a
// scheduled publish goes through exactly the same eligibility gate, the same
// automated first pass and the same review queue as a manual one — never a
// shortcut around it. Ownership is verified by the caller before this runs.

import { detectReel, feedEligibility, REEL_SOURCE_UPLOAD } from "./reels.ts";
import {
  alreadyScreened,
  clearModerationFields,
  moderationFields,
  screenVibeForFeed,
  VIBE_AI_VERDICT_REVIEW,
  VIBE_AI_VERDICT_SAFE,
} from "./vibeModeration.ts";
import { notifyAdminsOfPendingVibe } from "./vibeReviewNotify.ts";

export type PublishOutcome = {
  error?: string;
  reel?: any;
  needs_review?: boolean;
  ai_review?: any;
};

export async function publishReelToFeed(base44: any, reel: any, config: any): Promise<PublishOutcome> {
  if (!reel) return { error: "not_found" };
  if (!config?.shorts_enabled) return { error: "reels_disabled" };

  const nativeUpload = reel.reel_source === REEL_SOURCE_UPLOAD;
  if (nativeUpload) {
    if (reel.mux_asset_state !== "ready" || !reel.mux_playback_id) return { error: "video_not_ready" };
  } else if (!detectReel(reel.url)) {
    return { error: "unsupported_reel_link" };
  }

  const profileRows = await base44.asServiceRole.entities.BaddieProfile.filter(
    { id: reel.profile_id },
    "-created_date",
    1
  );
  const profile = profileRows?.[0];
  if (!profile) return { error: "profile_not_found" };
  // Feed eligibility only: the page has to be genuinely public and not 18+.
  // Search-engine indexing is a separate consent and is never read here.
  const feedGate = feedEligibility(profile);
  if (!feedGate.eligible) return { error: feedGate.reason };

  const aiEnabled = config.ai_review_enabled !== false;
  let screening: any = null;
  if (aiEnabled) {
    screening = alreadyScreened(reel)
      ? {
          verdict: reel.reel_ai_verdict || VIBE_AI_VERDICT_REVIEW,
          reason: reel.reel_ai_reason || "",
          categories: Array.isArray(reel.reel_ai_categories) ? reel.reel_ai_categories : [],
          confidence: Number(reel.reel_ai_confidence || 0),
        }
      : await screenVibeForFeed(base44, reel);
  }
  const autoPublish = aiEnabled
    ? screening.verdict === VIBE_AI_VERDICT_SAFE
    : !nativeUpload && config.manual_review_required === false;

  const patch: any = {
    reel_status: autoPublish ? "published" : "pending_review",
    reel_submitted_at: new Date().toISOString(),
    reel_review_note: "",
    ...(aiEnabled ? moderationFields(screening as any) : clearModerationFields()),
  };
  const updated = await base44.asServiceRole.entities.BaddieLink.update(reel.id, patch);
  if (!autoPublish) await notifyAdminsOfPendingVibe(base44, updated, patch.reel_ai_reason || "");

  return {
    reel: updated,
    needs_review: !autoPublish,
    ai_review: aiEnabled
      ? { verdict: patch.reel_ai_verdict, reason: patch.reel_ai_reason, categories: patch.reel_ai_categories }
      : null,
  };
}