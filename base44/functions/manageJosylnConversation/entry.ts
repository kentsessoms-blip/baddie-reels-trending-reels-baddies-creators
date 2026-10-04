import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  JOSYLN_NAME,
  JOSYLN_ORG,
  allowanceFor,
  bumpUsage,
  conversationSummary,
  getUsageRow,
  loadConfig,
  messageSummary,
  pruneExpired,
  recordEvent,
  redactTranscript,
  sanitizeText,
  CONTEXT_REGISTRY,
  JOSYLN_TOOLS,
  JOSYLN_CONTRACT_VERSION,
} from '../../shared/josyln.ts';
import { entitlementFor, findProfileForUser } from '../../shared/premiumTrial.ts';
import { supportSummaryFor } from '../../shared/josylnTools.ts';

// Josyln conversation access — the member's own side of the service boundary.
//
// - Identity always comes from the authenticated session; a conversation id in
//   the payload only ever *selects* among that member's own threads.
// - Listing, reading and deleting are scoped to the caller's user id.
// - Escalation reuses the app's existing support-ticket records and minimal,
//   member-approved context. It never claims a reply has happened.

const MAX_THREADS = 20;
const MAX_MESSAGES = 40;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = ['status', 'list', 'open', 'delete', 'close', 'feedback', 'escalate'].includes(body?.action)
      ? body.action
      : 'status';
    const config = await loadConfig(base44);

    const ownConversation = async (id: string) => {
      const clean = sanitizeText(id, 40);
      if (!clean) return null;
      const row = await base44.asServiceRole.entities.JosylnConversation.get(clean).catch(() => null);
      if (!row) return null;
      if (row.user_id !== user.id) return null; // never another member's thread
      if (row.organization_id && row.organization_id !== JOSYLN_ORG) return null;
      return row;
    };

    if (action === 'status') {
      const entitlement = await entitlementFor(base44, { userId: user.id });
      const allowance = allowanceFor(entitlement, config);
      const usage = await getUsageRow(base44, user.id).catch(() => null);
      const used = Number(usage?.requests || 0);
      return Response.json({
        assistant: {
          name: config.assistant_name || JOSYLN_NAME,
          is_ai: true,
          provider: 'Base44 managed AI',
          provider_configured: true,
          contract_version: JOSYLN_CONTRACT_VERSION,
        },
        enabled: config.enabled === true,
        paused_reason: config.paused_reason || '',
        guest_help_enabled: config.guest_help_enabled === true,
        tools: Object.entries(JOSYLN_TOOLS)
          .filter(([id]: any) => (config.tools_enabled || []).includes(id))
          .map(([id, meta]: any) => ({ id, label: meta.label })),
        allowance: {
          tier: allowance.tier,
          daily: allowance.daily,
          monthly: allowance.monthly,
          used_today: used,
          remaining_today: allowance.daily > 0 ? Math.max(0, allowance.daily - used) : 0,
          quotas_approved: allowance.quotas_approved,
          paid_allowance_enabled: allowance.paid_allowance_enabled,
        },
        retention_days: Number(config.retention_days || 90),
        max_input_chars: Number(config.max_input_chars || 1000),
        contexts: Object.values(CONTEXT_REGISTRY).map((c: any) => ({ key: c.key, label: c.label, status: c.status })),
        member: { id: user.id, organization_id: JOSYLN_ORG },
      });
    }

    if (action === 'list') {
      await pruneExpired(base44, user.id);
      const rows = await base44.asServiceRole.entities.JosylnConversation.filter(
        { user_id: String(user.id) },
        '-last_message_at',
        MAX_THREADS
      ).catch(() => []);
      return Response.json({ conversations: (rows || []).map(conversationSummary) });
    }

    if (action === 'open') {
      const conversation = await ownConversation(body?.conversation_id);
      if (!conversation) return Response.json({ error: 'Conversation not found.' }, { status: 404 });
      const rows = await base44.asServiceRole.entities.JosylnMessage.filter(
        { conversation_id: conversation.id },
        'created_date',
        MAX_MESSAGES
      ).catch(() => []);
      return Response.json({
        conversation: conversationSummary(conversation),
        messages: (rows || []).map(messageSummary),
      });
    }

    if (action === 'delete') {
      const conversation = await ownConversation(body?.conversation_id);
      if (!conversation) return Response.json({ error: 'Conversation not found.' }, { status: 404 });
      await base44.asServiceRole.entities.JosylnMessage.deleteMany({ conversation_id: conversation.id });
      await base44.asServiceRole.entities.JosylnConversation.delete(conversation.id);
      return Response.json({ deleted: true, conversation_id: conversation.id });
    }

    if (action === 'close') {
      const conversation = await ownConversation(body?.conversation_id);
      if (!conversation) return Response.json({ error: 'Conversation not found.' }, { status: 404 });
      const updated = await base44.asServiceRole.entities.JosylnConversation.update(conversation.id, { status: 'closed' });
      return Response.json({ conversation: conversationSummary(updated) });
    }

    if (action === 'feedback') {
      const rating = ['helpful', 'not_helpful'].includes(body?.rating) ? body.rating : null;
      if (!rating) return Response.json({ error: 'Rate the answer as helpful or not helpful.' }, { status: 400 });
      const conversation = body?.conversation_id ? await ownConversation(body.conversation_id) : null;
      await recordEvent(base44, {
        type: 'feedback',
        user_id: user.id,
        conversation_id: conversation?.id || '',
        rating,
        detail: sanitizeText(body?.note, 400),
        description: 'Member feedback on a Jasmine answer.',
      });
      return Response.json({ recorded: true });

    }

    if (action === 'escalate') {
      if (body?.approved !== true) return Response.json({ error: 'Approve the support summary before creating a ticket.' }, { status: 400 });
      const conversation = await ownConversation(body?.conversation_id);
      const summary = sanitizeText(body?.summary, 1200);
      if (summary.length < 10) return Response.json({ error: 'Add a short summary for the support team.' }, { status: 400 });

      const includeTranscript = body?.include_transcript === true;
      let transcript = '';
      if (includeTranscript && conversation) {
        const rows = await base44.asServiceRole.entities.JosylnMessage.filter(
          { conversation_id: conversation.id },
          'created_date',
          MAX_MESSAGES
        ).catch(() => []);
        transcript = redactTranscript(rows || [], 1500);
      }

      const profile = await findProfileForUser(base44, user.id);
      const ticket = await base44.asServiceRole.entities.SupportTicket.create({
        user_id: String(user.id),
        user_email: user.email || '',
        user_name: user.full_name || '',
        profile_id: profile?.id || '',
        subject: `Jasmine handoff: ${summary.slice(0, 70)}`,
        message: [
          summary,
          '',
          `— Raised from the ${config.assistant_name || JOSYLN_NAME} AI assistant.`,
          conversation ? `Conversation context: ${conversation.context_kind || 'other'} at ${sanitizeText(conversation.page_context, 120)}` : supportSummaryFor({ message: summary, context: { site_label: 'BaddieLink', path: '/' }, conversationId: conversation?.id || null }),
          includeTranscript && transcript ? `\nApproved transcript excerpt:\n${transcript}` : '',
          '\nA ticket records the request for a person to review. No reply has been sent yet.',
        ].filter(Boolean).join('\n').slice(0, 8000),
        status: 'open',
        priority: 'normal',
        description: 'Created from an approved Jasmine support handoff.',
      });

      if (conversation) {
        await base44.asServiceRole.entities.JosylnConversation.update(conversation.id, {
          status: 'escalated',
          escalated_at: new Date().toISOString(),
          ticket_id: ticket.id,
        });
      }
      await recordEvent(base44, {
        type: 'escalation',
        user_id: user.id,
        conversation_id: conversation?.id || '',
        detail: `ticket=${ticket.id}; transcript=${includeTranscript ? 'included' : 'not included'}`,
        description: 'Member approved a Jasmine support handoff.',
        resolved: false,
      });
      await bumpUsage(base44, user.id, {});
      return Response.json({
        ticket_id: ticket.id,
        created_at: ticket.created_date,
        status: 'open',
        note: 'Ticket created for a person to review. This is not an instant reply, and no response time is promised.',
      });
    }

    return Response.json({ error: 'Unsupported action' }, { status: 400 });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}