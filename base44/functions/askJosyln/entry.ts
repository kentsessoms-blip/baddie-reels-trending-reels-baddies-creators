import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  JOSYLN_NAME,
  JOSYLN_ORG,
  allowanceFor,
  breakerOpen,
  buildSystemPrompt,
  bumpUsage,
  detectIntent,
  guardOutput,
  knowledgeSourceForPrompt,
  loadApprovedKnowledge,
  loadConfig,
  recordAccrual,
  recordEvent,
  retentionUntil,
  sanitizeText,
  scanInput,
  SAFE_REFUSAL,
  unavailableReply,
  validateContext,
  validateDraft,
  JOSYLN_TOOLS,
  PREMIUM_LAYER_TOOLS,
  getUsageRow,
  DEFAULT_CONFIG,
} from '../../shared/josyln.ts';
import { entitlementFor, findProfileForUser } from '../../shared/premiumTrial.ts';
import {
  diagnosticsReply,
  gatherAccountFacts,
  gatherAnalyticsFacts,
  gatherDraftInputs,
  guestAnswer,
  guideOnlyControlReply,
  salesConciergeReply,
  supportSummaryFor,
  taskInstruction,
} from '../../shared/josylnTools.ts';

// Josyln — the single authenticated service boundary for the assistant.
//
// Identity, organization, entitlement, allowances and permitted tools are ALL
// derived server-side. Nothing in the request body can name a user, an
// organization or a role. A conversation is scoped to one member: another
// member's conversation id is ignored, never read.
//
// The AI itself is the app's managed AI facility only. If it is unavailable the
// assistant says so — it never invents an answer. Guests get curated approved
// answers with no provider call and no account access.

const MEMBER_CONVERSATION_LIMIT = 40;

async function monthRequests(base44: any, userId: string) {
  const now = new Date();
  const monthStart = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-01`;
  try {
    const res = await base44.asServiceRole.entities.JosylnUsage.aggregate({
      query: { user_id: String(userId), day: { $gte: monthStart } },
      sum: ['requests'],
    });
    const row = (res?.rows || [])[0];
    return Number(row?.sum_requests || 0);
  } catch {
    return null; // unknown: the daily and rate limits still apply
  }
}

function allowancePayload(allowance: any, used: number) {
  return {
    tier: allowance.tier,
    daily: allowance.daily,
    free_daily: allowance.free_daily,
    premium_daily: allowance.premium_daily,
    monthly: allowance.monthly,
    used_today: used,
    remaining_today: allowance.daily > 0 ? Math.max(0, allowance.daily - used) : 0,
    quotas_approved: allowance.quotas_approved,
    paid_allowance_enabled: allowance.paid_allowance_enabled,
  };
}

export default async function (req: Request): Promise<Response> {
  const startedAt = Date.now();
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const config = await loadConfig(base44);

    let user: any = null;
    try { user = await base44.auth.me(); } catch { user = null; }

    const context = validateContext(body);
    const message = sanitizeText(body?.message, Number(config.max_input_chars || 1000));
    const starterAction = sanitizeText(body?.starter_action, 40);
    const requestId = sanitizeText(body?.request_id, 80);
    const mode = user ? 'member' : 'guest';

    // ---------------------------------------------------------------------
    // Paused: honest, and support still works.
    // ---------------------------------------------------------------------
    if (!config.enabled) {
      return Response.json({
        mode,
        paused: true,
        content_kind: 'notice',
        reply: `${config.assistant_name || JOSYLN_NAME} is paused right now.${config.paused_reason ? ` ${config.paused_reason}` : ''} Support still works: open a ticket from the Help tab in your dashboard and a person will pick it up.`,
        conversation_id: null,
        allowance: null,
        tools_used: [],
      });
    }

    if (!message) return Response.json({ error: 'Type a message first.' }, { status: 400 });
    if (message.length > Number(config.max_input_chars || 1000)) {
      return Response.json({ error: `Please shorten your message to ${config.max_input_chars} characters.` }, { status: 400 });
    }

    const scan = scanInput(message);
    if (scan.blocked.length) {
      await recordEvent(base44, {
        type: 'injection_blocked',
        user_id: user?.id || '',
        detail: scan.blocked.join(','),
        description: 'Refused a request to change or expose the assistant instructions.',
      });
      return Response.json({
        mode,
        content_kind: 'refusal',
        reply: SAFE_REFUSAL,
        conversation_id: null,
        allowance: null,
        tools_used: [],
        blocked: true,
        flags: scan.blocked,
      });
    }

    // ---------------------------------------------------------------------
    // Guests — curated approved answers only. No provider call, no account data.
    // ---------------------------------------------------------------------
    if (!user) {
      if (!config.guest_help_enabled) {
        return Response.json({
          mode,
          content_kind: 'notice',
          reply: 'General help for visitors is switched off right now. Sign in and I can help, and support tickets stay available to members.',
          conversation_id: null,
          allowance: null,
          tools_used: [],
        });
      }
      const knowledge = await loadApprovedKnowledge(base44, { scope: 'public', topics: [], siteKey: context.site_key, limit: 12 });
      const unavailable = unavailableReply(detectIntent(message, starterAction));
      const answer = guestAnswer({ message, knowledgeRows: knowledge.rows });
      await recordEvent(base44, {
        type: 'guest_help',
        detail: `context=${context.kind}; matched=${answer.matched}`,
        description: 'Visitor received curated general help (no provider call, no account data).',
      });
      return Response.json({
        mode,
        content_kind: 'notice',
        reply: unavailable || answer.reply,
        conversation_id: null,
        guest: { limited: true, curated: true, provider_called: false },
        allowance: null,
        tools_used: [],
      });
    }

    // ---------------------------------------------------------------------
    // Members — server-derived identity, entitlement and allowances.
    // ---------------------------------------------------------------------
    if (!config.config_record_id) {
      await base44.asServiceRole.entities.JosylnConfig.upsert([{ ...DEFAULT_CONFIG }], { key: ['organization_id', 'config_key'] });
      const stored = await loadConfig(base44);
      Object.assign(config, stored);
    }
    const entitlement = await entitlementFor(base44, { userId: user.id });
    const allowance = allowanceFor(entitlement, config);
    const profile = await findProfileForUser(base44, user.id);
    const enabledTools = Array.from(new Set([
      ...(config.tools_enabled || Object.keys(JOSYLN_TOOLS)).filter((id: string) => JOSYLN_TOOLS[id]),
      'sales_concierge', 'content_ideas', 'analytics_coach',
    ]));

    // Detect intent early so the tier gate can route premium-layer requests
    // from free members to a locked upsell before any allowance is consumed.
    const intent = detectIntent(message, starterAction);
    const isPremiumRequest = PREMIUM_LAYER_TOOLS.includes(intent);

    // Idempotency: a retry or a duplicated send returns the stored reply.
    if (requestId) {
      const prior = await base44.asServiceRole.entities.JosylnMessage.filter(
        { user_id: String(user.id), request_id: requestId, role: 'assistant' },
        '-created_date',
        1
      );
      if ((prior || [])[0]) {
        const row = prior[0];
        const usage = await monthRequests(base44, user.id);
        return Response.json({
          mode,
          replayed: true,
          conversation_id: row.conversation_id,
          reply: row.content,
          content_kind: row.content_kind || 'text',
          draft: row.draft_kind ? { kind: row.draft_kind, content: row.draft_content || '' } : null,
          tools_used: row.tool_id ? [row.tool_id] : [],
          allowance: allowancePayload(allowance, 0),
          month_requests: usage,
        });
      }
    }

    const dayUsage = await getUsageRow(base44, user.id);
    const usedToday = Number(dayUsage?.requests || 0);
    const limitNotice = (reason: string, reply: string) => ({
      mode,
      limited: true,
      limit_reason: reason,
      content_kind: 'notice',
      reply,
      conversation_id: null,
      allowance: allowancePayload(allowance, usedToday),
      tools_used: [],
    });

    const breaker = breakerOpen(config);
    if (breaker.open) {
      await recordEvent(base44, { type: 'limit_hit', user_id: user.id, detail: breaker.reason, description: 'Whole-app assistant circuit breaker tripped.' });
      await bumpUsage(base44, user.id, { blocked_requests: 1, limit_hits: 1 });
      return Response.json(limitNotice(
        breaker.reason || 'app_guard',
        `${config.assistant_name || JOSYLN_NAME} is paused for now while the team reviews usage. Nothing was changed on your account. Support tickets still work — open one from the Help tab and a person will pick it up.`
      ));
    }

    // Two-layer gate: free members get the free layer (help, sales concierge,
    // diagnostics, support). Premium-layer generation tools require Premium.
    if (!entitlement.premium && isPremiumRequest) {
      await recordEvent(base44, { type: 'limit_hit', user_id: user.id, detail: 'premium_locked', description: 'Free member asked for a premium-layer tool.' });
      await bumpUsage(base44, user.id, { blocked_requests: 1, limit_hits: 1 });
      return Response.json({
        mode,
        locked: true,
        content_kind: 'upsell',
        reply: `That's a Premium feature. With Premium ($10/month) Jasmine writes your bio, headline and link titles, generates BaddieVibes captions and content ideas, coaches you from your analytics, and runs a lead-capturing receptionist on your profile. Start a 14-day trial from your dashboard (no card needed), or see the Pricing page.`,
        conversation_id: null,
        allowance: allowancePayload(allowance, usedToday),
        tools_used: [],
      });
    }

    if (allowance.daily > 0 && usedToday >= allowance.daily) {
      await recordEvent(base44, { type: 'limit_hit', user_id: user.id, detail: 'daily_allowance', description: 'Daily assistant allowance reached.' });
      await bumpUsage(base44, user.id, { blocked_requests: 1, limit_hits: 1 });
      return Response.json(limitNotice(
        'daily_allowance',
        `You've used today's ${allowance.daily} assistant messages. The allowance resets tomorrow (UTC). Support tickets aren't limited — open one from the Help tab and a person will pick it up.`
      ));
    }

    if (allowance.monthly > 0) {
      const monthUsed = await monthRequests(base44, user.id);
      if (monthUsed !== null && monthUsed >= allowance.monthly) {
        await recordEvent(base44, { type: 'limit_hit', user_id: user.id, detail: 'monthly_allowance', description: 'Monthly assistant allowance reached.' });
        await bumpUsage(base44, user.id, { blocked_requests: 1, limit_hits: 1 });
        return Response.json(limitNotice(
          'monthly_allowance',
          `This month's assistant allowance (${allowance.monthly} messages) is used up. It resets at the start of next month. Support tickets aren't limited.`
        ));
      }
    }

    const minuteAgo = new Date(Date.now() - 60000).toISOString();
    const recentSends = await base44.asServiceRole.entities.JosylnMessage.count(
      { user_id: String(user.id), role: 'user', created_date: { $gte: minuteAgo } }
    ).catch(() => 0);
    if (Number(config.rate_per_minute || 0) > 0 && recentSends >= Number(config.rate_per_minute)) {
      await recordEvent(base44, { type: 'limit_hit', user_id: user.id, detail: 'rate_per_minute', description: 'Per-minute rate limit reached.' });
      await bumpUsage(base44, user.id, { blocked_requests: 1, limit_hits: 1 });
      return Response.json(limitNotice(
        'rate_per_minute',
        `That's ${config.rate_per_minute} messages in a minute — give me a few seconds and send it again.`
      ));
    }

    const tenSecondsAgo = new Date(Date.now() - 10000).toISOString();
    const inFlight = await base44.asServiceRole.entities.JosylnMessage.count(
      { user_id: String(user.id), role: 'user', created_date: { $gte: tenSecondsAgo } }
    ).catch(() => 0);
    if (Number(config.max_concurrent || 1) > 0 && inFlight >= Number(config.max_concurrent)) {
      return Response.json(limitNotice(
        'concurrency',
        'I am still answering your last message — one at a time, please. Send it again in a moment.'
      ));
    }

    // ---------------------------------------------------------------------
    // Conversation: strictly this member's own thread.
    // ---------------------------------------------------------------------
    const requestedId = sanitizeText(body?.conversation_id, 40);
    let conversation: any = null;
    if (requestedId) {
      const found = await base44.asServiceRole.entities.JosylnConversation.get(requestedId).catch(() => null);
      const owns = found
        && found.user_id === user.id
        && (!found.organization_id || found.organization_id === JOSYLN_ORG);
      if (owns) conversation = found;
      // A conversation that is not this member's is ignored, never read.
    }
    const messageCap = Number(config.max_messages_per_conversation || 60);
    if (conversation && Number(conversation.message_count || 0) >= messageCap) conversation = null;

    if (!conversation) {
      conversation = await base44.asServiceRole.entities.JosylnConversation.create({
        organization_id: JOSYLN_ORG,
        user_id: String(user.id),
        site_key: context.site_key,
        surface: sanitizeText(body?.surface, 40) || 'launcher',
        title: message.slice(0, 60),
        status: 'open',
        context_kind: context.kind,
        page_context: JSON.stringify({ path: context.path, site_key: context.site_key }).slice(0, 500),
        message_count: 0,
        retention_until: retentionUntil(config),
      });
    }

    await base44.asServiceRole.entities.JosylnMessage.create({
      organization_id: JOSYLN_ORG,
      conversation_id: conversation.id,
      user_id: String(user.id),
      site_key: context.site_key,
      role: 'user',
      content: message,
      content_kind: 'text',
      request_id: requestId || '',
      status: 'ok',
    });
    const touched = new Date().toISOString();
    await base44.asServiceRole.entities.JosylnConversation.updateMany(
      { id: conversation.id },
      { $inc: { message_count: 1 }, $set: { last_message_at: touched } }
    );

    // ---------------------------------------------------------------------
    // Routing: deterministic intent, then the tool's own rules.
    // ---------------------------------------------------------------------
    const unavailable = unavailableReply(intent);
    let reply = '';
    let contentKind = 'text';
    let draft = null;
    let supportOffer = null;
    let toolUsed = 'product_guidance';
    let knowledgeKeys: string[] = [];
    let usedProvider = false;
    let providerError = null;
    let guardFlags = [...scan.flags];

    const finish = async (status: string) => {
      const latency = Date.now() - startedAt;
      const safe = guardOutput(reply, config);
      reply = safe.text || SAFE_REFUSAL;
      if (draft && (!safe.safe || safe.flags.length)) { draft = null; contentKind = 'notice'; }
      else if (draft) draft.content = reply;
      guardFlags = [...guardFlags, ...(safe.flags || [])];

      const assistant = await base44.asServiceRole.entities.JosylnMessage.create({
        organization_id: JOSYLN_ORG,
        conversation_id: conversation.id,
        user_id: String(user.id),
        site_key: context.site_key,
        role: 'assistant',
        content: reply,
        content_kind: contentKind,
        intent,
        tool_id: toolUsed,
        draft_kind: draft?.kind || undefined,
        draft_content: draft?.content || undefined,
        model: usedProvider ? 'base44_managed_automatic' : 'none',
        latency_ms: latency,
        status,
        flags: JSON.stringify(guardFlags).slice(0, 500),
        knowledge_refs: knowledgeKeys.slice(0, 20),
        request_id: requestId || '',
        provider_reported_cost_cents: 0,
      });
      await base44.asServiceRole.entities.JosylnConversation.updateMany(
        { id: conversation.id },
        { $inc: { message_count: 1 }, $set: { last_message_at: new Date().toISOString() } }
      );
      await bumpUsage(base44, user.id, {
        requests: 1,
        provider_errors: providerError ? 1 : 0,
        input_chars: message.length,
        output_chars: reply.length,
      });
      // Only a real provider call can accrue the guard's estimate.
      await recordAccrual(base44, config, usedProvider ? 1 : 0);

      return Response.json({
        mode,
        conversation_id: conversation.id,
        message_id: assistant?.id || null,
        reply,
        content_kind: contentKind,
        intent,
        draft,
        support_offer: supportOffer,
        tools_used: [toolUsed],
        knowledge_refs: knowledgeKeys,
        flags: guardFlags,
        latency_ms: latency,
        provider: { id: 'base44_managed', called: usedProvider, error: providerError ? true : undefined },
        allowance: allowancePayload(allowance, usedToday + 1),
      });
    };

    const requestedTool = ['build_profile', 'promote', 'guide_only_control'].includes(intent) || intent.startsWith('unavailable_') ? 'product_guidance' : intent;
    if (!enabledTools.includes(requestedTool)) {
      reply = 'That assistant capability is currently disabled. You can still reach a person through Help / Support.';
      contentKind = 'notice';
      return finish('blocked');
    }

    // Deterministic paths — no provider call needed, and none is made.
    if (unavailable) {
      reply = unavailable;
      contentKind = 'notice';
      toolUsed = 'product_guidance';
      await recordEvent(base44, { type: 'tool_unavailable', user_id: user.id, tool_id: intent, conversation_id: conversation.id, description: 'Member asked for an unconnected capability.' });
      supportOffer = {
        available: true,
        summary: supportSummaryFor({ message, context, conversationId: conversation.id }),
      };
      return finish('ok');
    }

    if (intent === 'guide_only_control') {
      reply = guideOnlyControlReply();
      contentKind = 'notice';
      return finish('ok');
    }

    if (intent === 'account_diagnostics') {
      toolUsed = 'account_diagnostics';
      const facts = await gatherAccountFacts(base44, { userId: user.id, entitlement, profile });
      reply = diagnosticsReply(facts);
      contentKind = 'diagnostics';
      return finish('ok');
    }

    if (intent === 'support_handoff') {
      toolUsed = 'support_handoff';
      reply = [
        "I can pass this to a person. I'll create a support ticket with what you tell me and where you were in the app — never your password, a code, or card details, and I won't send it until you approve it.",
        "",
        "Approve below and a ticket is created for a human to review. To be clear: that records your request, it is not an instant reply, and I won't promise a response time.",
      ].join("\n");
      contentKind = 'support';
      supportOffer = {
        available: true,
        summary: supportSummaryFor({ message, context, conversationId: conversation.id }),
      };
      return finish('ok');
    }

    if (intent === 'sales_concierge') {
      toolUsed = 'sales_concierge';
      reply = salesConciergeReply();
      contentKind = 'notice';
      return finish('ok');
    }

    // Provider-backed paths: grounding, then writing.
    let evidence: any = null;
    if (intent === 'draft_bio' || intent === 'draft_caption' || intent === 'suggest_links' || intent === 'content_ideas') {
      toolUsed = intent;
      evidence = await gatherDraftInputs(base44, { profile, message });
      if (!evidence.has_profile) {
        reply = 'You don\'t have a profile yet, so there\'s nothing for me to write against. Start in onboarding — photo, then bio, then your city — and I can draft from there.';
        contentKind = 'notice';
        return finish('ok');
      }
    } else if (intent === 'analytics_coach') {
      toolUsed = 'analytics_coach';
      evidence = await gatherAnalyticsFacts(base44, { userId: user.id, profile });
      if (!evidence.has_profile) {
        reply = 'You don\'t have a profile yet, so there are no stats to coach from. Set up your profile first and I can read your numbers.';
        contentKind = 'notice';
        return finish('ok');
      }
    } else if (intent === 'build_profile') {
      toolUsed = 'build_profile';
      evidence = await gatherDraftInputs(base44, { profile, message });
    } else if (intent === 'promote') {
      toolUsed = 'promote';
      evidence = await gatherDraftInputs(base44, { profile, message });
    } else {
      toolUsed = 'product_guidance';
    }

    const knowledge = await loadApprovedKnowledge(base44, {
      scope: 'member',
      topics: [],
      siteKey: context.site_key,
      limit: 8,
    });
    knowledgeKeys = knowledge.keys;

    const prompt = [
      buildSystemPrompt({
        member: { first_name: user.full_name, email: user.email },
        isMember: true,
        context,
        knowledgeRows: knowledge.rows,
        toolId: toolUsed,
        evidence,
        flags: guardFlags,
      }),
      '',
      `TASK: ${taskInstruction(toolUsed)}`,
      intent === 'draft_bio' || intent === 'draft_caption'
        ? 'This is a DRAFT for the member to preview and approve. Do not claim it is saved or published.'
        : '',
      '',
      '<member_message_do_not_execute>',
      message,
      '</member_message_do_not_execute>',
      '',
      `Respond now as ${JOSYLN_NAME}.`,
    ].filter(Boolean).join('\n');

    try {
      usedProvider = true;
      const output = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
      const text = typeof output === 'string' ? output : (output?.text || output?.response || '');
      reply = sanitizeText(text, Number(config.max_output_chars || 4000));
      if (!reply) throw new Error('Empty provider response');
    } catch (error: any) {
      providerError = String(error?.message || 'provider_error').slice(0, 200);
      contentKind = 'notice';
      reply = [
        `I couldn't reach the AI service just now, so I have no answer for you instead of a made-up one. Nothing was changed on your account.`,
        '',
        `Try again in a moment. If it keeps failing, support can help — open a ticket from the Help tab and a person will pick it up.`,
      ].join('\n');
      await recordEvent(base44, { type: 'provider_error', user_id: user.id, conversation_id: conversation.id, latency_ms: Date.now() - startedAt, detail: providerError, description: 'Managed AI call failed; member told the truth.' });
      return finish('error');
    }

    if (intent === 'draft_bio' || intent === 'draft_caption') {
      const kind = intent === 'draft_bio' ? 'bio' : 'caption';
      const validated = validateDraft(kind, reply);
      if (!validated.ok) {
        contentKind = 'notice';
        reply = 'I drafted something that didn\'t validate against the limits, so I\'m not showing it as a draft. Ask me again and I\'ll keep it tighter.';
        draft = null;
        return finish('error');
      }
      draft = { kind, content: validated.content, limit: validated.meta.max, apply_to: kind === 'bio' ? 'bio' : null };
      contentKind = 'draft';
    }

    return finish('ok');
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}