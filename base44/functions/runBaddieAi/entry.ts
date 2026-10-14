import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { entitlementFor, findProfileForUser } from '../../shared/premiumTrial.ts';
import { ensureAiConfig, loadMemberState, saveMemberState, featureEnabled, AI_ORG } from '../../shared/aiConfig.ts';
import { checkMemberAction, recordUsage, usageFields } from '../../shared/aiUsage.ts';
import { runAiTask, clampText, AI_HONESTY_RULES } from '../../shared/aiEngine.ts';
import { screenText, redactedExcerpt } from '../../shared/aiGuard.ts';
import { loadEvents, eventsForPrompt } from '../../shared/aiEvents.ts';

// Baddie AI — the premium member suite (Bio & Profile Designer, Caption &
// Content Writer, Event Discovery).
//
// Approval gates are structural here: this function returns drafts only. It
// never writes a profile field, never sends a message, never posts anything and
// never books anything. The member applies what they approve through the
// existing saveProfile / LinkManager / ThemeStudio paths. The free card
// activation wizard is a separate flow (buildClaimProfile) and is untouched.

const PLATFORMS = ['instagram', 'tiktok', 'youtube', 'x', 'threads', 'pinterest', 'facebook', 'snapchat'];
const TONES = ['bold & confident', 'soft & sweet', 'funny', 'luxury', 'edgy', 'professional'];
const THEME_PRESETS = ['baddie', 'minimal', 'neon', 'pastel', 'luxury', 'sunset', 'card'];
const FEATURES = ['bio', 'link_titles', 'captions', 'hooks', 'ideas', 'events'];

function cleanHex(value: any, fallback = '#ec4899'): string {
  const text = String(value ?? '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(text) ? text.toLowerCase() : fallback;
}

function pick(value: any, allowed: string[], fallback: string): string {
  const text = String(value ?? '').trim().toLowerCase();
  return allowed.includes(text) ? text : fallback;
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Sign in to use Baddie AI.' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const feature = String(body?.feature || '').trim().toLowerCase();
    if (!FEATURES.includes(feature)) return Response.json({ error: 'Unknown AI feature.' }, { status: 400 });

    const profile = await findProfileForUser(base44, user.id, body?.profile_id);
    if (!profile) return Response.json({ error: 'Create your profile first.' }, { status: 404 });

    const { config } = await ensureAiConfig(base44);
    if (!featureEnabled(config, feature)) {
      return Response.json({ error: 'This AI feature is switched off right now.', code: 'feature_disabled' }, { status: 403 });
    }

    const entitlement = await entitlementFor(base44, { userId: user.id, profile });
    const { state } = await loadMemberState(base44, user.id);

    // Event Discovery touches a third-party events feed, so it needs an explicit
    // consent on record (config.require_events_consent) before it is ever called.
    let eventsConsent = state.events_consent;
    if (feature === 'events' && config.require_events_consent) {
      if (body?.consent === true) {
        await saveMemberState(base44, user.id, {
          events_consent: 'granted',
          events_consent_at: new Date().toISOString(),
        });
        eventsConsent = 'granted';
      }
      if (eventsConsent !== 'granted') {
        return Response.json({
          error: 'Event Discovery needs your consent before it queries the events feed.',
          code: 'consent_required',
          consent: {
            required: true,
            grants: 'granted',
            withdraws: 'withdrawn',
            integration: 'BaddieClubs public events feed (read-only)',
            endpoint: config.events_api_url,
          },
        }, { status: 403 });
      }
    }
    if (feature === 'events' && eventsConsent === 'withdrawn') {
      return Response.json({ error: 'You withdrew events consent. Re-grant it to use Event Discovery.', code: 'consent_withdrawn' }, { status: 403 });
    }

    const gate = await checkMemberAction({
      base44,
      userId: user.id,
      entitlement,
      config,
      state,
      feature,
    });
    if (!gate.allowed) {
      return Response.json({ error: gate.message, code: gate.code, meter: gate.meter }, { status: 403 });
    }

    // Gather feature input, bounded and screened before any model call.
    const answers = body?.answers || {};
    const input = {
      name: clampText(answers.name, 60),
      vibe: clampText(answers.vibe, 40),
      craft: clampText(answers.craft, 160),
      socials: clampText(answers.socials, 200),
      current_bio: clampText(answers.current_bio, 500),
      topic: clampText(body?.topic, 300),
      question: clampText(body?.question, 300),
      city: clampText(body?.city, 60),
      platform: pick(body?.platform, PLATFORMS, 'instagram'),
      tone: pick(body?.tone, TONES, 'bold & confident'),
      count: Math.min(5, Math.max(1, Number(body?.count) || 3)),
    };

    const userText = [input.name, input.vibe, input.craft, input.socials, input.current_bio, input.topic, input.question].filter(Boolean).join(' \n ');
    const screen = screenText(userText, 'member');
    if (!screen.allowed) {
      await recordUsage(base44, {
        user_id: user.id,
        profile_id: profile.id,
        feature,
        source: 'member',
        status: 'blocked',
        block_reason: screen.category || 'safety',
      });
      return Response.json({ error: screen.reason, code: 'blocked_by_safety', meter: gate.meter }, { status: 403 });
    }

    // Build the feature prompt + output schema.
    let prompt = '';
    let schema: Record<string, any> | null = null;
    let eventPayload: any = null;

    if (feature === 'bio' || feature === 'link_titles') {
      const linkLabels = await base44.asServiceRole.entities.BaddieLink
        .filter({ profile_id: profile.id }, { sort: 'order', limit: 20, fields: ['label', 'category'] })
        .then((page: any) => (page?.items || []).map((l: any) => clampText(l.label, 40)).filter(Boolean))
        .catch(() => []);
      prompt = [
        'You are the Baddie AI profile designer for BaddieLink, a link-in-bio and digital card platform for creators.',
        'Draft profile basics from the member\'s own answers. Warm, confident, specific to what they said.',
        '',
        AI_HONESTY_RULES,
        '',
        `Member name: ${input.name || 'not given'}`,
        `Vibe: ${input.vibe || 'not given'}`,
        `What they do: ${input.craft || 'not given'}`,
        `Socials: ${input.socials || 'not given'}`,
        `Their own words (may be empty): ${input.current_bio || 'not given'}`,
        `Their existing link labels: ${linkLabels.length ? linkLabels.join(', ') : 'none yet'}`,
        '',
        feature === 'link_titles'
          ? 'Return improved titles and subtitles for the existing link labels only. Keep the same meaning.'
          : 'Write the display name, a short first-person bio, better titles for their existing links, and one theme suggestion.',
        '',
        'Return only JSON with this shape:',
        '{"display_name": string (max 40 chars), "bio": string (1-2 sentences, max 220 chars, first person, no emoji, no hashtags, no links, no @handles),',
        ' "link_titles": [{"label": string (max 24 chars), "subtitle": string (max 60 chars)}] (max 5, only for the labels listed above; empty array if none),',
        ' "theme": {"preset": one of "baddie","minimal","neon","pastel","luxury","sunset","card", "color": "#rrggbb", "reason": string (max 120 chars)},',
        ' "notes": string (max 160 chars, what the member should adjust or add)}',
      ].join('\n');
      schema = {
        type: 'object',
        properties: {
          display_name: { type: 'string' },
          bio: { type: 'string' },
          link_titles: {
            type: 'array',
            items: {
              type: 'object',
              properties: { label: { type: 'string' }, subtitle: { type: 'string' } },
              required: ['label'],
            },
          },
          theme: {
            type: 'object',
            properties: { preset: { type: 'string' }, color: { type: 'string' }, reason: { type: 'string' } },
            required: ['preset'],
          },
          notes: { type: 'string' },
        },
        required: ['display_name', 'bio'],
      };
    } else if (feature === 'captions' || feature === 'hooks' || feature === 'ideas') {
      const kindLine = feature === 'captions'
        ? 'Write ready-to-paste captions of 1-3 short lines each, at most one emoji.'
        : feature === 'hooks'
          ? 'Write scroll-stopping first lines, each under 90 characters.'
          : 'Write concrete content ideas, each one line naming the format (reel, carousel, story, live).';
      prompt = [
        `You are the Baddie AI content writer for a creator on BaddieLink. Write for ${input.platform}.`,
        `Tone: ${input.tone}.`,
        `What they do: ${input.craft || 'creator'} (${input.vibe || 'their usual vibe'}).`,
        `Topic to write about: ${input.topic || 'their everyday creator life'}`,
        '',
        AI_HONESTY_RULES,
        'Exception for this feature: up to 3 generic hashtags are allowed on captions only, never brand or event hashtags, and never on hooks or ideas.',
        '',
        kindLine,
        `Return exactly ${input.count} items. No links, no @handles, no follower or income claims, no promises of brand deals or results.`,
        '',
        'Return only JSON with this shape:',
        `{"items": string[] (exactly ${input.count} items)}`,
      ].join('\n');
      schema = {
        type: 'object',
        properties: { items: { type: 'array', items: { type: 'string' } } },
        required: ['items'],
      };
    } else {
      // Event Discovery: fetch first (with honest fallback), then let the model
      // only ever talk about the events it was handed.
      eventPayload = await loadEvents(base44, config, { city: input.city, limit: 12 });
      prompt = [
        'You are the Baddie AI event assistant for BaddieLink.',
        `Member question: ${input.question || 'What is happening soon?'}`,
        input.city ? `They asked about: ${input.city}` : '',
        '',
        'Event data available right now:',
        eventsForPrompt(eventPayload.events),
        '',
        'Absolute honesty rules:',
        '- Answer ONLY from the event list above. Never invent events, venues, dates, prices, line-ups or ticket links.',
        '- If the list does not contain what they asked for, say plainly that you do not have it and suggest checking back later.',
        '- If an event has no date listed, say the date is not listed.',
        '- Never claim the member is attending, invited or booked.',
        '- Keep the answer under 90 words. No markdown, no bullet characters.',
        '',
        'Return only JSON with this shape: {"answer": string}',
      ].filter(Boolean).join('\n');
      schema = { type: 'object', properties: { answer: { type: 'string' } }, required: ['answer'] };
    }

    let result: any = null;
    try {
      result = await runAiTask({ base44, config, feature, prompt, schema });
    } catch (error) {
      await recordUsage(base44, {
        user_id: user.id,
        profile_id: profile.id,
        feature,
        source: 'member',
        status: 'failed',
        error_code: String((error as any)?.message || 'model_unavailable').slice(0, 120),
      });
      return Response.json({ error: 'Baddie AI is busy right now. Try again in a moment.', code: 'model_unavailable' }, { status: 502 });
    }

    // Screen the model's own output before the member ever sees it.
    const outputScreen = screenText(result.text, 'member');
    if (!outputScreen.allowed) {
      await base44.asServiceRole.entities.AiModerationFlag.create({
        organization_id: AI_ORG,
        source: 'member_output',
        owner_user_id: user.id,
        profile_id: profile.id,
        profile_username: profile.username,
        feature,
        reason: 'unsafe',
        excerpt: redactedExcerpt(result.text, 400),
        status: 'open',
        action_taken: 'content_blocked',
      });
      await recordUsage(base44, {
        user_id: user.id,
        profile_id: profile.id,
        feature,
        source: 'member',
        status: 'flagged',
        block_reason: outputScreen.category || 'output_screen',
        ...usageFields(result),
      });
      return Response.json({
        error: 'That draft was withheld by our safety rules. Try rephrasing your request.',
        code: 'blocked_by_safety',
        meter: gate.meter,
      }, { status: 403 });
    }

    const parsed = result.data || {};
    let output: any = {};

    if (feature === 'bio' || feature === 'link_titles') {
      const titles = Array.isArray(parsed.link_titles) ? parsed.link_titles.slice(0, 5) : [];
      output = {
        display_name: clampText(parsed.display_name, 40),
        bio: clampText(parsed.bio, 220),
        link_titles: titles
          .map((t: any) => ({ label: clampText(t?.label, 24), subtitle: clampText(t?.subtitle, 60) }))
          .filter((t: any) => t.label),
        theme: {
          preset: THEME_PRESETS.includes(String(parsed?.theme?.preset || '')) ? String(parsed.theme.preset) : 'baddie',
          color: cleanHex(parsed?.theme?.color),
          reason: clampText(parsed?.theme?.reason, 120),
        },
        notes: clampText(parsed?.notes, 160),
      };
      if (feature === 'link_titles') {
        output = { link_titles: output.link_titles, notes: output.notes };
      }
    } else if (feature === 'events') {
      output = {
        answer: clampText(parsed.answer, 700),
        events: eventPayload?.events || [],
        sources: eventPayload?.sources || [],
        notice: eventPayload?.notice || '',
        external_available: !!eventPayload?.external_available,
      };
    } else {
      const items = Array.isArray(parsed.items) ? parsed.items.slice(0, input.count) : [];
      output = { items: items.map((i: any) => clampText(i, 400)).filter(Boolean) };
    }

    // Private per-member history (never any visitor exchange). Stores what the
    // member asked in their own words and the draft they got back — not the
    // internal prompt.
    const nowIso = new Date().toISOString();
    const memberWords = clampText(
      feature === 'events'
        ? (input.question || 'What is happening soon?')
        : feature === 'bio' || feature === 'link_titles'
          ? [input.name, input.vibe, input.craft].filter(Boolean).join(' · ')
          : (input.topic || 'Content request'),
      300,
    );
    const title = clampText(memberWords || `${feature} draft`, 120);
    const conversation = await base44.asServiceRole.entities.AiConversation.create({
      organization_id: AI_ORG,
      user_id: user.id,
      profile_id: profile.id,
      feature,
      title,
      messages: [
        { role: 'user', content: memberWords, ts: nowIso },
        { role: 'assistant', content: clampText(JSON.stringify(output), 4000), ts: nowIso, model: result.model },
      ],
      message_count: 2,
      last_message_at: nowIso,
    }).catch(() => null);

    await recordUsage(base44, {
      user_id: user.id,
      profile_id: profile.id,
      feature,
      source: 'member',
      status: 'completed',
      ...usageFields(result),
    });

    const meter = await checkMemberAction({ base44, userId: user.id, entitlement, config, state, feature })
      .then((r: any) => r.meter)
      .catch(() => gate.meter);

    return Response.json({
      feature,
      output,
      conversation_id: conversation?.id || null,
      model_tier: result.tier,
      model: result.model,
      meter,
    });
  } catch (error) {
    return Response.json({ error: 'Baddie AI could not finish that request.' }, { status: 500 });
  }
}