import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  JOSYLN_CONTRACT_VERSION,
  JOSYLN_ORG,
  breakerOpen,
  contractDescriptor,
  loadConfig,
  recordEvent,
  sanitizeText,
  JOSYLN_TOOLS,
  SITE_REGISTRY,
  UNAVAILABLE_TOOLS,
  BUILT_IN_FACTS,
  parseSiteLinks,
} from '../../shared/josyln.ts';

// Josyln admin control surface. Role-checked, org-scoped, and every mutation is
// written to the existing append-only admin audit log with actor, prior state,
// new state and reason. Nothing here can widen a member's permissions.

const CONFIG_NUMBERS = [
  'free_daily_allowance', 'free_monthly_allowance', 'paid_daily_allowance', 'rate_per_minute',
  'max_concurrent', 'max_input_chars', 'max_output_chars', 'max_messages_per_conversation',
  'monthly_request_cap', 'monthly_budget_cents', 'estimated_cost_per_request_cents', 'retention_days',
];
const CONFIG_FLAGS = ['enabled', 'guest_help_enabled', 'quota_approved', 'paid_allowance_enabled'];
const CONFIG_TEXT = ['paused_reason', 'assistant_name', 'quota_note'];
const CONFIG_ARRAYS = ['tools_enabled'];

async function audit(base44: any, user: any, action: string, prior: string, next: string, reason: string) {
  try {
    await base44.asServiceRole.entities.AdminAuditLog.create({
      action,
      target_user_id: user.id,
      details: JSON.stringify({
        organization_id: JOSYLN_ORG,
        actor_user_id: user.id,
        actor_email: user.email || '',
        prior_state: prior,
        new_state: next,
        reason: String(reason || '').slice(0, 300),
      }),
      description: `Jasmine assistant: ${action}`,
    });
  } catch {
    console.error('josyln audit write failed', action);
  }
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const action = [
      'status', 'save_config', 'save_knowledge', 'set_knowledge_status', 'delete_knowledge',
      'save_site_links', 'list_conversations', 'list_events', 'resolve_escalation', 'conversation_detail',
    ].includes(body?.action) ? body.action : 'status';

    const config = await loadConfig(base44);

    const configRecordId = async () => {
      if (config.config_record_id) return config.config_record_id;
      const rows = await base44.asServiceRole.entities.JosylnConfig.filter({ config_key: 'josyln' }, '-updated_date', 1);
      return (rows || [])[0]?.id || null;
    };

    // ---------------------------------------------------------------- status
    if (action === 'status') {
      const now = Date.now();
      const dayAgo = new Date(now - 86400000).toISOString();
      const weekAgoDay = new Date(now - 7 * 86400000).toISOString().slice(0, 10);
      const today = new Date().toISOString().slice(0, 10);

      const [todayUsage, weekUsage, openEscalations, feedbackHelpful, feedbackNotHelpful, conversations, approvedKnowledge, draftKnowledge, limitHits, errors, recentEvents] = await Promise.all([
        base44.asServiceRole.entities.JosylnUsage.filter({ day: today }, '-created_date', 200).catch(() => []),
        base44.asServiceRole.entities.JosylnUsage.filter({ day: { $gte: weekAgoDay } }, '-day', 500).catch(() => []),
        base44.asServiceRole.entities.JosylnEvent.count({ type: 'escalation', resolved: false }).catch(() => 0),
        base44.asServiceRole.entities.JosylnEvent.count({ type: 'feedback', rating: 'helpful' }).catch(() => 0),
        base44.asServiceRole.entities.JosylnEvent.count({ type: 'feedback', rating: 'not_helpful' }).catch(() => 0),
        base44.asServiceRole.entities.JosylnConversation.count({ organization_id: JOSYLN_ORG }).catch(() => 0),
        base44.asServiceRole.entities.JosylnKnowledge.count({ organization_id: JOSYLN_ORG, status: 'approved' }).catch(() => 0),
        base44.asServiceRole.entities.JosylnKnowledge.count({ organization_id: JOSYLN_ORG, status: 'draft' }).catch(() => 0),
        base44.asServiceRole.entities.JosylnEvent.count({ type: 'limit_hit', created_date: { $gte: dayAgo } }).catch(() => 0),
        base44.asServiceRole.entities.JosylnEvent.count({ type: 'provider_error', created_date: { $gte: dayAgo } }).catch(() => 0),
        base44.asServiceRole.entities.JosylnEvent.filter({ organization_id: JOSYLN_ORG }, '-created_date', 30).catch(() => []),
      ]);

      const sum = (rows: any[], field: string) => (rows || []).reduce((total, row) => total + Number(row?.[field] || 0), 0);
      const breaker = breakerOpen(config);
      const links = parseSiteLinks(config);

      return Response.json({
        config,
        config_record_id: config.config_record_id || null,
        contract_version: JOSYLN_CONTRACT_VERSION,
        contract: contractDescriptor(config),
        health: {
          enabled: config.enabled === true,
          provider: 'base44_managed',
          provider_configured: true,
          provider_note: 'Base44 managed AI via the app\'s own integration. No external provider key is used or stored.',
          circuit_breaker_open: breaker.open,
          circuit_breaker_reason: breaker.reason || null,
          quota_approved: config.quota_approved === true,
          quota_blocker: config.quota_approved === true ? null : (config.quota_note || 'Allowance numbers are not approved yet.'),
          paid_allowance_enabled: config.paid_allowance_enabled === true,
          approved_knowledge: approvedKnowledge,
          draft_knowledge: draftKnowledge,
          built_in_facts_awaiting_review: BUILT_IN_FACTS.map((f) => ({ key: f.key, title: f.title })),
          verified_destinations: links,
          unverified_sites: Object.values(SITE_REGISTRY).filter((s: any) => s.status !== 'connected' || !links[s.key]).map((s: any) => ({
            key: s.key,
            label: s.label,
            status: s.status,
            evidence: s.evidence,
            routed: !!links[s.key],
          })),
          unavailable_tools: UNAVAILABLE_TOOLS.map((t) => t.id),
        },
        stats: {
          requests_today: sum(todayUsage, 'requests'),
          blocked_today: sum(todayUsage, 'blocked_requests'),
          input_chars_today: sum(todayUsage, 'input_chars'),
          output_chars_today: sum(todayUsage, 'output_chars'),
          requests_7d: sum(weekUsage, 'requests'),
          limit_hits_24h: limitHits,
          provider_errors_24h: errors,
          members_today: (todayUsage || []).length,
          conversations_total: conversations,
          escalations_open: openEscalations,
          feedback: { helpful: feedbackHelpful, not_helpful: feedbackNotHelpful },
          cost_source: Number(config.estimated_cost_per_request_cents || 0) > 0 ? 'estimated' : 'not_reported',
          cost_note: Number(config.estimated_cost_per_request_cents || 0) > 0
            ? 'Guard estimate only, from the per-request figure the owner set. Not a bill.'
            : 'The managed AI reports no cost figure to this app, so no cost is shown as actual.',
        },
        events: (recentEvents || []).map((e: any) => ({
          id: e.id,
          type: e.type,
          detail: e.detail || '',
          rating: e.rating || null,
          resolved: e.resolved === true,
          user_id: e.user_id || '',
          conversation_id: e.conversation_id || '',
          created_date: e.created_date,
        })),
      });
    }

    // ----------------------------------------------------------- save_config
    if (action === 'save_config') {
      const patch: Record<string, any> = {};
      const input = body?.config || {};
      for (const key of CONFIG_NUMBERS) {
        if (!Object.prototype.hasOwnProperty.call(input, key)) continue;
        const value = Number(input[key]);
        if (!Number.isFinite(value) || value < 0 || value > 1000000) {
          return Response.json({ error: `Invalid value for ${key}.` }, { status: 400 });
        }
        patch[key] = Math.round(value);
      }
      if (patch.retention_days !== undefined && (patch.retention_days < 1 || patch.retention_days > 365)) {
        return Response.json({ error: 'Retention must be between 1 and 365 days.' }, { status: 400 });
      }
      for (const key of CONFIG_FLAGS) {
        if (Object.prototype.hasOwnProperty.call(input, key)) patch[key] = input[key] === true;
      }
      for (const key of CONFIG_TEXT) {
        if (Object.prototype.hasOwnProperty.call(input, key)) patch[key] = sanitizeText(input[key], 300);
      }
      if (Object.prototype.hasOwnProperty.call(input, 'tools_enabled')) {
        const list = Array.isArray(input.tools_enabled) ? input.tools_enabled : [];
        patch.tools_enabled = list.filter((id: string) => JOSYLN_TOOLS[id]);
      }
      if (patch.paid_allowance_enabled === true && patch.quota_approved === false) {
        return Response.json({ error: 'Approve the allowance numbers before enabling paid AI allowances.' }, { status: 400 });
      }
      if (!Object.keys(patch).length) return Response.json({ error: 'Nothing to update' }, { status: 400 });

      patch.updated_by = user.id;
      patch.organization_id = JOSYLN_ORG;
      patch.config_key = 'josyln';
      const existingId = await configRecordId();
      const saved = existingId
        ? await base44.asServiceRole.entities.JosylnConfig.update(existingId, patch)
        : await base44.asServiceRole.entities.JosylnConfig.create(patch);
      await audit(base44, user, 'update_josyln_config', config.enabled ? 'enabled' : 'disabled', JSON.stringify(patch).slice(0, 300), body?.reason || '');
      await recordEvent(base44, { type: 'config_change', user_id: user.id, detail: JSON.stringify(patch).slice(0, 300), description: 'Jasmine configuration updated by an admin.' });
      return Response.json({ config: saved });
    }

    // ------------------------------------------------------- knowledge items
    if (action === 'save_knowledge') {
      const key = sanitizeText(body?.key, 80);
      const bodyText = sanitizeText(body?.body, 4000);
      if (!key || bodyText.length < 8) return Response.json({ error: 'A knowledge item needs a key and an approved fact.' }, { status: 400 });
      const existing = await base44.asServiceRole.entities.JosylnKnowledge.filter({ organization_id: JOSYLN_ORG, key }, '-updated_date', 5);
      const prior = (existing || [])[0];
      const status = ['draft', 'approved', 'hidden'].includes(body?.status) ? body.status : (prior?.status || 'draft');
      const payload = {
        organization_id: JOSYLN_ORG,
        key,
        title: sanitizeText(body?.title, 200),
        body: bodyText,
        topics: (Array.isArray(body?.topics) ? body.topics : []).map((t: any) => sanitizeText(t, 40)).filter(Boolean).slice(0, 12),
        scope: ['public', 'member', 'admin'].includes(body?.scope) ? body.scope : (prior?.scope || 'public'),
        status,
        version: Number(prior?.version || 0) + 1,
        source_label: sanitizeText(body?.source_label, 200),
        source_url: sanitizeText(body?.source_url, 500),
        priority: Number.isFinite(Number(body?.priority)) ? Math.round(Number(body.priority)) : Number(prior?.priority || 0),
        site_key: sanitizeText(body?.site_key, 40) || prior?.site_key || 'baddielink',
        reviewed_by: status === 'approved' ? user.id : (prior?.reviewed_by || ''),
        approved_at: status === 'approved' ? new Date().toISOString() : (prior?.approved_at || null),
      };
      const saved = prior
        ? await base44.asServiceRole.entities.JosylnKnowledge.update(prior.id, payload)
        : await base44.asServiceRole.entities.JosylnKnowledge.create(payload);
      const approvedCount = await base44.asServiceRole.entities.JosylnKnowledge.count({ organization_id: JOSYLN_ORG, status: 'approved' });
      const existingConfigId = await configRecordId();
      if (existingConfigId) {
        await base44.asServiceRole.entities.JosylnConfig.update(existingConfigId, { knowledge_version: Number(config.knowledge_version || 1) + 1 });
      }
      await audit(base44, user, 'save_josyln_knowledge', prior ? `v${prior.version} ${prior.status}` : 'new', `v${payload.version} ${status}`, key);
      return Response.json({ knowledge: saved, approved_count: approvedCount });
    }

    if (action === 'set_knowledge_status' || action === 'delete_knowledge') {
      const id = sanitizeText(body?.id, 40);
      const row = id ? await base44.asServiceRole.entities.JosylnKnowledge.get(id).catch(() => null) : null;
      if (!row) return Response.json({ error: 'Knowledge item not found.' }, { status: 404 });
      if (action === 'delete_knowledge') {
        await base44.asServiceRole.entities.JosylnKnowledge.delete(row.id);
        await audit(base44, user, 'delete_josyln_knowledge', `${row.key} ${row.status}`, 'deleted', body?.reason || '');
        return Response.json({ deleted: true });
      }
      const status = ['draft', 'approved', 'hidden'].includes(body?.status) ? body.status : null;
      if (!status) return Response.json({ error: 'Choose a real status.' }, { status: 400 });
      const updated = await base44.asServiceRole.entities.JosylnKnowledge.update(row.id, {
        status,
        reviewed_by: status === 'approved' ? user.id : row.reviewed_by || '',
        approved_at: status === 'approved' ? new Date().toISOString() : row.approved_at || null,
        version: Number(row.version || 1) + 1,
      });
      await audit(base44, user, 'set_josyln_knowledge_status', row.status, status, row.key);
      return Response.json({ knowledge: updated });
    }

    // ------------------------------------------------------------ site links
    if (action === 'save_site_links') {
      const input = body?.links && typeof body.links === 'object' ? body.links : {};
      const cleaned: Record<string, string> = {};
      for (const [key, value] of Object.entries(input)) {
        if (!SITE_REGISTRY[key]) continue;
        const url = sanitizeText(value, 300);
        if (!url) continue;
        if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/[^\s]*)?$/i.test(url)) {
          return Response.json({ error: `Enter a full https:// destination for ${SITE_REGISTRY[key].label}.` }, { status: 400 });
        }
        cleaned[key] = url;
      }
      const existingId = await configRecordId();
      const payload = {
        organization_id: JOSYLN_ORG,
        config_key: 'josyln',
        site_links: JSON.stringify(cleaned),
        site_links_verified_at: new Date().toISOString(),
        updated_by: user.id,
      };
      const saved = existingId
        ? await base44.asServiceRole.entities.JosylnConfig.update(existingId, payload)
        : await base44.asServiceRole.entities.JosylnConfig.create(payload);
      await audit(base44, user, 'save_josyln_site_links', config.site_links || '{}', JSON.stringify(cleaned).slice(0, 300), body?.reason || '');
      return Response.json({ config: saved, links: cleaned });
    }

    // ------------------------------------------------- conversations & events
    if (action === 'list_conversations') {
      const query: Record<string, any> = { organization_id: JOSYLN_ORG };
      if (['open', 'escalated', 'closed'].includes(body?.status)) query.status = body.status;
      const rows = await base44.asServiceRole.entities.JosylnConversation.filter(query, '-last_message_at', 50).catch(() => []);
      return Response.json({
        conversations: (rows || []).map((row: any) => ({
          id: row.id,
          user_id: row.user_id,
          title: row.title || '',
          status: row.status,
          context_kind: row.context_kind,
          site_key: row.site_key,
          message_count: Number(row.message_count || 0),
          ticket_id: row.ticket_id || '',
          last_message_at: row.last_message_at || row.updated_date,
        })),
      });
    }

    if (action === 'conversation_detail') {
      const id = sanitizeText(body?.id, 40);
      const row = id ? await base44.asServiceRole.entities.JosylnConversation.get(id).catch(() => null) : null;
      if (!row) return Response.json({ error: 'Conversation not found.' }, { status: 404 });
      const messages = await base44.asServiceRole.entities.JosylnMessage.filter({ conversation_id: row.id }, 'created_date', 40).catch(() => []);
      return Response.json({
        conversation: { id: row.id, user_id: row.user_id, status: row.status, context_kind: row.context_kind, ticket_id: row.ticket_id || '' },
        messages: (messages || []).map((m: any) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          content_kind: m.content_kind,
          tool_id: m.tool_id,
          status: m.status,
          flags: m.flags || '',
          latency_ms: m.latency_ms || 0,
          created_date: m.created_date,
        })),
      });
    }

    if (action === 'list_events') {
      const query: Record<string, any> = { organization_id: JOSYLN_ORG };
      if (['limit_hit', 'guard_blocked', 'provider_error', 'injection_blocked', 'tool_unavailable', 'escalation', 'feedback', 'guest_help', 'config_change'].includes(body?.type)) query.type = body.type;
      const rows = await base44.asServiceRole.entities.JosylnEvent.filter(query, '-created_date', 50).catch(() => []);
      return Response.json({ events: rows || [] });
    }

    if (action === 'resolve_escalation') {
      const id = sanitizeText(body?.id, 40);
      const row = id ? await base44.asServiceRole.entities.JosylnEvent.get(id).catch(() => null) : null;
      if (!row || row.type !== 'escalation') return Response.json({ error: 'Escalation not found.' }, { status: 404 });
      const updated = await base44.asServiceRole.entities.JosylnEvent.update(row.id, {
        resolved: body?.resolved !== false,
        detail: sanitizeText(`${row.detail || ''} | ${body?.note || ''}`, 600),
      });
      await audit(base44, user, 'resolve_josyln_escalation', row.resolved ? 'resolved' : 'open', body?.resolved !== false ? 'resolved' : 'open', body?.note || '');
      return Response.json({ event: updated });
    }

    return Response.json({ error: 'Unsupported action' }, { status: 400 });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}