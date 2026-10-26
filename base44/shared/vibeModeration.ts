// BaddieVibes — the automated first pass over a vibe submitted to the public feed.
//
// Honest scope: this is a model judgement over a few still frames of the actual
// submitted video, plus the title and caption the creator wrote. It can only
// APPROVE. A clearly safe result publishes the vibe; anything flagged, uncertain,
// unreadable or unavailable goes to a human in the moderation queue. It never
// rejects, and nothing here trusts a client claim — the frames are derived from
// the stored record and the decision is written to the reel itself.

import { screenText, redactedExcerpt } from './aiGuard.ts';
import { parseJson } from './aiEngine.ts';
import { REEL_PLATFORM_LABELS } from './reels.ts';
import { getAsset, muxAccess } from './muxVibe.ts';

export const VIBE_AI_VERDICT_SAFE = 'safe';
export const VIBE_AI_VERDICT_REVIEW = 'review';
export const VIBE_AI_VERDICT_UNAVAILABLE = 'unavailable';

// A clearly safe answer is the only thing that publishes without a human, so the
// bar is deliberately high: a hesitant model answer is a review, never a publish.
export const VIBE_AI_MIN_CONFIDENCE = 0.75;
export const VIBE_AI_MAX_FRAMES = 3;

export const VIBE_AI_CATEGORIES = [
  'sexual_content',
  'nudity',
  'minors',
  'violence',
  'weapons',
  'drugs',
  'hate',
  'harassment',
  'self_harm',
  'illegal_activity',
  'graphic',
  'spam',
  'other',
];

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    safe_for_public_feed: {
      type: 'boolean',
      description: 'True only when the video is clearly suitable for a public feed.',
    },
    confidence: { type: 'number', description: 'How confident you are, from 0 to 1.' },
    categories: {
      type: 'array',
      items: { type: 'string', enum: VIBE_AI_CATEGORIES },
      description: 'Policy concerns actually observed in the frames. Empty when there are none.',
    },
    reason: {
      type: 'string',
      description: 'One short sentence naming what you saw. No quotes, no links, no personal details.',
    },
  },
  required: ['safe_for_public_feed', 'confidence', 'categories', 'reason'],
};

/** The text screen's own vocabulary, mapped onto the reason codes admins read. */
const TEXT_SCREEN_CATEGORY: Record<string, string> = {
  minor_sexual: 'minors',
  threats: 'violence',
  self_harm: 'self_harm',
  weapons: 'weapons',
  illegal_drugs: 'drugs',
  doxxing: 'harassment',
  explicit_public: 'sexual_content',
};

function httpUrl(value: any): string | null {
  try {
    const url = new URL(String(value || '').trim());
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : null;
  } catch {
    return null;
  }
}

/**
 * Stills of the submitted video itself, best source first, capped and
 * de-duplicated. A native upload and a YouTube link both expose real frames of
 * the video; the other platforms only have whatever still the creator saved, and
 * an entry with no readable frame is reviewed by a human instead.
 */
/**
 * Where the stills come from. A native upload's own length is known, so the
 * three stills are spread across the whole clip: a phone recording often opens
 * on a blurry or dark first second, and judging only the opening is how an
 * ordinary clip gets held for a human. With no known length the old fixed
 * offsets stand, so this never asks for a still the video does not have.
 */
function frameTimes(durationSec: number): number[] {
  if (!(Number.isFinite(durationSec) && durationSec > 0)) return [1, 3, 6];
  return [0.2, 0.5, 0.8].map((share) => Math.max(0.4, Math.round(durationSec * share * 10) / 10));
}

/** The real length of a native upload, read from Mux. 0 when it cannot be read. */
async function vibeDurationSec(reel: any): Promise<number> {
  const assetId = String(reel?.mux_asset_id || '').trim();
  if (!assetId) return 0;
  try {
    const asset = await getAsset(muxAccess(), assetId);
    const duration = Number(asset?.duration || 0);
    return Number.isFinite(duration) && duration > 0 ? duration : 0;
  } catch {
    return 0;
  }
}

export function vibeFrameUrls(reel: any, durationSec = 0): string[] {
  const frames: string[] = [];
  const playbackId = String(reel?.mux_playback_id || reel?.playback_id || '').trim();
  if (playbackId) {
    for (const at of frameTimes(durationSec)) {
      frames.push(`https://image.mux.com/${playbackId}/thumbnail.jpg?time=${at}&width=640`);
    }
  }

  const videoId = String(reel?.reel_video_id || '').trim();
  if (!frames.length && String(reel?.reel_platform || '') === 'youtube' && /^[A-Za-z0-9_-]{6,}$/.test(videoId)) {
    // Three different stills of the same video, all served publicly by YouTube.
    for (const name of ['hqdefault', 'hq2', 'hq3']) {
      frames.push(`https://i.ytimg.com/vi/${videoId}/${name}.jpg`);
    }
  }

  const stored = httpUrl(reel?.reel_thumbnail);
  if (stored) frames.push(stored);

  return Array.from(new Set(frames)).slice(0, VIBE_AI_MAX_FRAMES);
}

function buildPrompt(opts: { title: string; caption: string; platform: string | null; frames: number }) {
  const label = opts.platform ? REEL_PLATFORM_LABELS[opts.platform] || opts.platform : 'unknown';
  return [
    'You are screening one short video that a creator submitted to the public feed of an adults-only social app.',
    'You are shown still frames taken from the video, plus the title and caption the creator wrote.',
    '',
    'Judge only what you can actually see and read here. These are stills, not the whole video: if the frames do not show the content clearly, or you are unsure for any reason, answer safe_for_public_feed = false. Never guess in favour of approval.',
    '',
    'Answer false when the frames show or strongly suggest any of:',
    '- sexual content, nudity or sexualised posing;',
    '- anyone who appears to be a minor;',
    '- graphic violence, injury, gore, weapons or threats;',
    '- drugs or other illegal activity;',
    '- hate symbols, harassment or cruelty;',
    '- content that looks stolen, spammy or like a scam.',
    'Also answer false when the title or caption is explicit, sexual, abusive or promotes illegal activity.',
    '',
    'Otherwise, when this is an ordinary lifestyle, beauty, fashion, music, dance, fitness or business clip with nothing concerning in it, answer safe_for_public_feed = true and give your confidence from 0 to 1.',
    '',
    'Never quote the caption or any on-screen text back, and never include links, handles or personal details in the reason.',
    '',
    `Title: ${opts.title || '(none)'}`,
    `Caption: ${opts.caption || '(none)'}`,
    `Platform the link came from: ${label}`,
    `Stills provided: ${opts.frames}`,
  ].join('\n');
}

export type VibeScreening = {
  verdict: string;
  reason: string;
  categories: string[];
  confidence: number;
  media_checked: boolean;
  model: string;
  latency_ms: number;
};

/** One screening pass over one vibe. Never throws — an unusable answer is a review. */
export async function screenVibeForFeed(base44: any, reel: any): Promise<VibeScreening> {
  const started = Date.now();
  const title = String(reel?.label || '').slice(0, 120);
  const caption = String(reel?.description || '').slice(0, 1000);

  const textScreen = screenText(`${title}\n${caption}`, 'member');
  if (!textScreen.allowed) {
    return {
      verdict: VIBE_AI_VERDICT_REVIEW,
      reason: 'The title or caption broke our safety rules, so a person needs to look at this.',
      categories: [TEXT_SCREEN_CATEGORY[textScreen.category] || 'other'],
      confidence: 1,
      media_checked: false,
      model: '',
      latency_ms: Date.now() - started,
    };
  }

  const frames = vibeFrameUrls(reel, await vibeDurationSec(reel));
  if (!frames.length) {
    return {
      verdict: VIBE_AI_VERDICT_UNAVAILABLE,
      reason: 'No still of this video could be read automatically, so a person needs to review it.',
      categories: ['other'],
      confidence: 0,
      media_checked: false,
      model: '',
      latency_ms: Date.now() - started,
    };
  }

  let data: any = null;
  try {
    const output = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: buildPrompt({
        title,
        caption,
        platform: reel?.reel_platform || null,
        frames: frames.length,
      }),
      file_urls: frames,
      response_json_schema: RESPONSE_SCHEMA,
    });
    data = parseJson(output);
  } catch (error: any) {
    console.warn('vibe_screen_failed', String(error?.message || '').slice(0, 160));
  }

  if (!data || typeof data.safe_for_public_feed !== 'boolean') {
    return {
      verdict: VIBE_AI_VERDICT_UNAVAILABLE,
      reason: 'Automatic screening did not return a usable answer, so a person needs to review this.',
      categories: ['other'],
      confidence: 0,
      media_checked: false,
      model: '',
      latency_ms: Date.now() - started,
    };
  }

  const confidence = Math.min(1, Math.max(0, Number(data.confidence) || 0));
  const categories = (Array.isArray(data.categories) ? data.categories : [])
    .filter((category: any) => VIBE_AI_CATEGORIES.includes(category))
    .slice(0, 6);
  const clean = data.safe_for_public_feed === true && !categories.length;
  const safe = clean && confidence >= VIBE_AI_MIN_CONFIDENCE;

  return {
    verdict: safe ? VIBE_AI_VERDICT_SAFE : VIBE_AI_VERDICT_REVIEW,
    reason: safe
      ? 'Automatic screening found nothing to flag in the video stills, title or caption.'
      : clean
        ? 'Automatic screening was not confident enough to publish this without a person checking.'
        : redactedExcerpt(data.reason, 300) || 'Automatic screening flagged something in this video for a person to check.',
    categories,
    confidence,
    media_checked: true,
    model: 'automatic',
    latency_ms: Date.now() - started,
  };
}

/** Was this exact submission already screened? A repeat click must not re-decide it. */
export function alreadyScreened(reel: any): boolean {
  const checked = Date.parse(String(reel?.reel_ai_checked_at || ''));
  const submitted = Date.parse(String(reel?.reel_submitted_at || ''));
  if (!Number.isFinite(checked) || !Number.isFinite(submitted)) return false;
  return checked >= submitted;
}

/** The moderation fields written onto the reel. Reason codes only, never frames. */
export function moderationFields(result: VibeScreening) {
  return {
    reel_ai_verdict: result.verdict,
    reel_ai_reason: String(result.reason || '').slice(0, 300),
    reel_ai_categories: (result.categories || []).slice(0, 6),
    reel_ai_confidence: Number(result.confidence) || 0,
    reel_ai_checked_at: new Date().toISOString(),
    reel_ai_model: String(result.model || '').slice(0, 60),
  };
}

/** Clears the screening when the video behind a vibe changes, so it is never stale. */
export function clearModerationFields() {
  return {
    reel_ai_verdict: '',
    reel_ai_reason: '',
    reel_ai_categories: [],
    reel_ai_confidence: 0,
    reel_ai_checked_at: '',
    reel_ai_model: '',
  };
}