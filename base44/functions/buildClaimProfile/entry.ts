import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { cardOrgStrict, logCardEvent } from '../../shared/cardActivation.ts';

// AI profile setup during CARD ACTIVATION — free for the member who is
// activating a card. This is not the Premium AI suite: Profile Builder and
// Content Creator stay Premium-only, and this endpoint cannot be used as a
// free general-purpose writer.
//
// Why that holds:
// - A real card must be mid-activation FOR THIS MEMBER: either pre-assigned to
//   their account and awaiting activation, or unclaimed inventory they are
//   claiming. No card, no AI.
// - Bounded per member, bounded input, and one model call.
// - The model never writes URLs. It only picks a platform key and a handle; the
//   URL is composed here from the server-side template table below, so a bad
//   model response can never put an arbitrary link on a member's profile.
// - If the model is unavailable or returns something unusable, a deterministic
//   draft is built from the member's own answers, so activation is never
//   blocked by AI. The response says which one was used.
const MAX_DRAFTS_PER_MEMBER = 10;
const PLATFORMS = {
  instagram: { label: 'Instagram', emoji: '📸', url: (h) => `https://instagram.com/${h}` },
  tiktok: { label: 'TikTok', emoji: '🎵', url: (h) => `https://tiktok.com/@${h}` },
  snapchat: { label: 'Snapchat', emoji: '👻', url: (h) => `https://snapchat.com/add/${h}` },
  youtube: { label: 'YouTube', emoji: '▶', url: (h) => `https://youtube.com/@${h}` },
  x: { label: 'X', emoji: '✕', url: (h) => `https://x.com/${h}` },
  facebook: { label: 'Facebook', emoji: '👍', url: (h) => `https://facebook.com/${h}` },
  threads: { label: 'Threads', emoji: '🧵', url: (h) => `https://www.threads.com/@${h}` },
  pinterest: { label: 'Pinterest', emoji: '📌', url: (h) => `https://pinterest.com/${h}` },
  twitch: { label: 'Twitch', emoji: '🎮', url: (h) => `https://twitch.tv/${h}` },
  kick: { label: 'Kick', emoji: '👾', url: (h) => `https://kick.com/${h}` },
  linkedin: { label: 'LinkedIn', emoji: 'in', url: (h) => `https://linkedin.com/in/${h}` },
  discord: { label: 'Discord', emoji: '💬', url: (h) => `https://discord.gg/${h}` },
  lemon8: { label: 'Lemon8', emoji: '🍋', url: (h) => `https://www.lemon8-app.com/@${h}` },
};
const PLATFORM_KEYS = Object.keys(PLATFORMS);
const VIBES = ['bold & glam', 'soft & cute', 'edgy & dark', 'clean & professional', 'fun & playful'];

function cleanText(value: any, max: number): string {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function cleanHandle(value: any): string {
  return String(value ?? '').replace(/^@+/, '').replace(/[^A-Za-z0-9._-]/g, '').slice(0, 40);
}

function allowedPlatform(value: any): string {
  const key = String(value ?? '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  if (PLATFORM_KEYS.includes(key)) return key;
  const hit = PLATFORM_KEYS.find((k) => PLATFORMS[k].label.toLowerCase().replace(/[^a-z0-9]/g, '') === key);
  return hit || '';
}

// Compose the starter links from the member's own social handles, never from
// model-authored URLs.
function buildLinks(entries: any[]): any[] {
  const seen = new Set();
  const links = [];
  for (const entry of entries) {
    const platform = allowedPlatform(entry?.platform);
    const handle = cleanHandle(entry?.handle);
    if (!platform || !handle) continue;
    const key = `${platform}:${handle.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    links.push({
      platform,
      label: cleanText(entry?.label, 40) || PLATFORMS[platform].label,
      icon: PLATFORMS[platform].emoji,
      url: PLATFORMS[platform].url(handle),
    });
    if (links.length >= 5) break;
  }
  return links;
}

// Used when the model is unavailable or unusable: still a real profile, built
// only from what the member typed — nothing invented.
function fallbackDraft(answers: any, links: any[]) {
  const name = cleanText(answers.name, 60);
  const vibe = cleanText(answers.vibe, 40);
  const craft = cleanText(answers.craft, 120);
  const sentence = [craft ? `${craft.replace(/\.$/, '')}.` : '', vibe ? `${vibe} energy.` : ''].join(' ').trim();
  const bio = cleanText(`${sentence} Every link I have, in one place.`.trim(), 220);
  return { display_name: name, bio, links };
}

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Sign in to set up your card.' }, { status: 401 });

    const sr = base44.asServiceRole;
    const body = await req.json().catch(() => ({}));
    const code = String(body.card_code || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{6,24}$/.test(code)) return Response.json({ error: 'That card link is not valid.' }, { status: 400 });

    const card = (await sr.entities.NfcCard.filter({ card_code: code }))[0] || null;
    const assignedToMe = !!card && card.owner_id === user.id && card.status === 'pending';
    const unclaimedInventory = !!card && !card.owner_id && !!card.claim_pin && card.status === 'active' && cardOrgStrict(card);
    if (!assignedToMe && !unclaimedInventory) {
      return Response.json({ error: 'AI setup is part of activating a BaddieLink card. Open your card link first.' }, { status: 403 });
    }

    const past = await sr.entities.CardAuditEvent.filter({ actor_user_id: user.id, action: 'claim_draft' }, { limit: 50 });
    if ((past || []).length >= MAX_DRAFTS_PER_MEMBER) {
      return Response.json({ error: "You've used this setup already. Finish your profile from your dashboard, or contact support." }, { status: 429 });
    }

    const answersIn = body.answers || {};
    const answers = {
      name: cleanText(answersIn.name, 60),
      vibe: cleanText(answersIn.vibe, 40),
      craft: cleanText(answersIn.craft, 120),
    };
    const socials = Array.isArray(answersIn.socials) ? answersIn.socials.slice(0, 6) : [];
    if (!answers.name) return Response.json({ error: 'Add your name first.' }, { status: 400 });

    const ownLinks = buildLinks(socials);
    let draft = fallbackDraft(answers, ownLinks);
    let usedAi = false;

    const socialList = socials.map((s) => `${allowedPlatform(s?.platform) || 'other'}: ${cleanHandle(s?.handle)}`).filter((s) => !s.endsWith(':')).join(', ') || 'none given';
    const prompt = [
      'You are writing profile basics for a new member of BaddieLink, a free link-in-bio and digital card platform for creators.',
      'Write the member\'s display name and a short first-person bio from their own answers, in a warm, confident voice that matches the vibe they picked.',
      '',
      'Absolute honesty rules:',
      '- Use only what the member told you. Never invent followers, income, awards, clients, brands, locations, prices, or services.',
      '- Never claim verification, partnerships or endorsements.',
      '- No hashtags, no contact details, no links, no @handles in the bio text.',
      '- No emojis in the bio. Plain, natural sentences.',
      '',
      `Member name: ${answers.name}`,
      `Vibe: ${answers.vibe || 'not given'}`,
      `What they do: ${answers.craft || 'not given'}`,
      `Socials they listed: ${socialList}`,
      '',
      'Return only JSON with this shape:',
      '{ "display_name": string (their name, max 40 characters), "bio": string (1-2 short sentences, max 220 characters) }',
    ].join('\n');

    try {
      const output = await sr.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: { display_name: { type: 'string' }, bio: { type: 'string' } },
          required: ['display_name', 'bio'],
        },
      });
      const parsed = typeof output === 'string' ? JSON.parse(output) : output;
      const displayName = cleanText(parsed?.display_name, 40);
      const bio = cleanText(parsed?.bio, 220);
      if (displayName && bio) {
        draft = { display_name: displayName, bio, links: ownLinks };
        usedAi = true;
      }
    } catch (error) {
      console.warn('Claim profile AI unavailable, using answers only', { message: String(error?.message || '').slice(0, 200) });
    }

    await logCardEvent(sr, {
      card,
      cardCode: code,
      actorId: user.id,
      action: 'claim_draft',
      outcome: 'success',
      detail: `links:${draft.links.length};ai:${usedAi ? 1 : 0}`,
    });

    return Response.json({ draft, used_ai: usedAi });
  } catch (error) {
    return Response.json({ error: 'Unable to build your profile right now.' }, { status: 500 });
  }
}