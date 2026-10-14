import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { AI_ORG, AI_CONFIG_KEY, AI_DEFAULTS, ensureAiConfig, mergeAiConfig, loadMemberState, saveMemberState, monthKey } from '../../shared/aiConfig.ts';
import { writeAdminAudit } from '../../shared/adminAudit.ts';

// Admin console for Baddie AI: cost dashboard (estimated tokens per member per
// day), usage rules + feature toggles + model routing, the moderation queue, and
// the audit trail of every AI admin change. Admin-only, always audited.
//
// Honesty note carried into the UI: token figures are ESTIMATES derived from
// prompt/response length, because the model call does not return a usage object.

const NUMERIC_LIMITS: Record<string, [number, number]> = {
  premium_monthly_actions: [0, 100000],
  free_monthly_actions: [0, 100000],
  warn_threshold_percent: [1, 100],
  member_actions_per_hour: [1, 5000],
  member_actions_per_day: [1, 20000],
  visitor_questions_per_hour: [1, 5000],
  visitor_leads_per_hour: [1, 1000],
  lead_daily_cap: [0, 10000],
  min_member_age: [13, 21],
};
const BOOLEAN_KEYS = [
  'feat_bio_designer', 'feat_content_writer', 'feat_event_discovery', 'feat_receptionist',
  'feat_visitor_reports', 'receptionist_collect_leads', 'events_api_enabled',
  'moderation_auto_flag', 'require_events_consent',
];
const FLAG_ACTIONS = ['dismiss', 'block', 'warn', 'suspend_ai'];

async function resolveEmails(base44: any, ids: string[]): Promise<Record<string, string>> {
  const unique = Array.from(new Set(ids.filter(Boolean))).slice(0, 60);
  if (!unique.length) return {};
  try {
    const page = await base44.asServiceRole.entities.User.filter({ id: { $in: unique } }, { limit: 100 });
    const map: Record<string, string> = {};
    for (const row of page?.items || page || []) {
      if (row?.id) map[row.id] = row.email || '';
    }
    return map;
  } catch (_err) {
    return {};
  }
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user || user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || 'overview');

    if (action === 'overview') {
      const now = Date.now();
      const month = monthKey(now);
      const since = new Date(now - 13 * 86400000).toISOString();
      const events = base44.asServiceRole.entities.AiUsageEvent;
      const settled = await Promise.allSettled([
        events.aggregate({ query: { month_key: month }, groupBy: 'feature', sum: ['total_tokens_est'] }),
        events.aggregate({ query: { created_date: { $gte: since } }, dateBucket: { field: 'created_date', unit: 'day' }, sum: ['total_tokens_est'] }),
        events.aggregate({ query: { month_key: month }, groupBy: 'member_day_key', sum: ['total_tokens_est'], sort: '-sum_total_tokens_est', limit: 50 }),
        events.count({ month_key: month }),
        events.filter({}, { sort: '-created_date', limit: 60, fields: ['user_id', 'feature', 'source', 'status', 'model', 'model_tier', 'total_tokens_est', 'latency_ms', 'day_key', 'created_date'] }),
        base44.asServiceRole.entities.AiModerationFlag.count({ status: 'open' }),
      ]);
      const val = (i: number, fallback: any) => (settled[i].status === 'fulfilled' ? (settled[i] as any).value : fallback);

      const byFeature = val(0, { rows: [] })?.rows || [];
      const byDay = val(1, { rows: [] })?.rows || [];
      const byMemberDay = val(2, { rows: [] })?.rows || [];
      const monthEvents = Number(val(3, 0)) || 0;
      const recentPage: any = val(4, null);
      const recentEvents = recentPage?.items || [];
      const openFlags = Number(val(5, 0)) || 0;

      const extra = await Promise.allSettled([
        events.count({ month_key: month, status: 'blocked' }),
        events.count({ month_key: month, status: 'flagged' }),
        base44.asServiceRole.entities.AiMemberState.filter({ ai_access: 'suspended' }, { sort: '-updated_date', limit: 25 }),
      ]);
      const blocked = Number(extra[0].status === 'fulfilled' ? extra[0].value : 0) || 0;
      const flagged = Number(extra[1].status === 'fulfilled' ? extra[1].value : 0) || 0;
      const suspendedRows = extra[2].status === 'fulfilled' ? ((extra[2].value as any)?.items || []) : [];

      const emails = await resolveEmails(base44, [
        ...byMemberDay.map((r: any) => String(r.member_day_key || '').split(':')[0]),
        ...recentEvents.map((r: any) => r.user_id),
        ...suspendedRows.map((r: any) => r.user_id),
      ]);

      return Response.json({
        month_key: month,
        totals: {
          events: monthEvents,
          blocked,
          flagged,
          open_flags: openFlags,
          tokens_est: byFeature.reduce((sum: number, r: any) => sum + Number(r.sum_total_tokens_est || 0), 0),
        },
        by_feature: byFeature.map((r: any) => ({
          feature: r.feature,
          events: Number(r.count || 0),
          tokens_est: Number(r.sum_total_tokens_est || 0),
        })),
        by_day: byDay.map((r: any) => ({
          day: r.date || r.day || '',
          events: Number(r.count || 0),
          tokens_est: Number(r.sum_total_tokens_est || 0),
        })),
        per_member_day: byMemberDay.slice(0, 40).map((r: any) => {
          const [userId, day] = String(r.member_day_key || '').split(':');
          return {
            user_id: userId,
            email: emails[userId] || '',
            day: day || '',
            events: Number(r.count || 0),
            tokens_est: Number(r.sum_total_tokens_est || 0),
          };
        }),
        recent_events: recentEvents.map((r: any) => ({
          user_id: r.user_id,
          email: emails[r.user_id] || '',
          feature: r.feature,
          source: r.source,
          status: r.status,
          model: r.model,
          model_tier: r.model_tier,
          tokens_est: Number(r.total_tokens_est || 0),
          latency_ms: Number(r.latency_ms || 0),
          day: r.day_key || '',
          created_date: r.created_date,
        })),
        suspended: suspendedRows.map((r: any) => ({
          user_id: r.user_id,
          email: emails[r.user_id] || '',
          reason: r.suspension_reason || '',
          suspended_at: r.suspended_at || '',
        })),
      });
    }

    if (action === 'get_config') {
      const { row, config } = await ensureAiConfig(base44);
      return Response.json({ config, config_id: row?.id || null });
    }

    if (action === 'save_config') {
      const incoming = body?.config || {};
      const clean: Record<string, any> = {};
      for (const [key, [min, max]] of Object.entries(NUMERIC_LIMITS)) {
        if (incoming[key] === undefined) continue;
        const n = Number(incoming[key]);
        if (!Number.isFinite(n)) continue;
        clean[key] = Math.min(max, Math.max(min, Math.floor(n)));
      }
      for (const key of BOOLEAN_KEYS) {
        if (typeof incoming[key] === 'boolean') clean[key] = incoming[key];
      }
      for (const key of ['cheap_model', 'strong_model']) {
        const text = String(incoming[key] ?? '').trim();
        if (text && text.length <= 60) clean[key] = text;
      }
      if (Array.isArray(incoming.strong_features)) {
        clean.strong_features = incoming.strong_features
          .filter((f: any) => ['bio', 'link_titles', 'captions', 'hooks', 'ideas', 'events', 'receptionist'].includes(f));
      }
      const url = String(incoming.events_api_url ?? '').trim();
      if (url) {
        if (!/^https:\/\//.test(url)) return Response.json({ error: 'The events endpoint must be an https URL.' }, { status: 400 });
        clean.events_api_url = url.slice(0, 300);
      }

      const { row } = await ensureAiConfig(base44);
      const saved = row
        ? await base44.asServiceRole.entities.AiConfig.update(row.id, { ...clean, updated_by: user.id })
        : await base44.asServiceRole.entities.AiConfig.create({
          organization_id: AI_ORG,
          config_key: AI_CONFIG_KEY,
          ...AI_DEFAULTS,
          ...clean,
          updated_by: user.id,
        });

      await writeAdminAudit(base44, user, 'ai_config_updated', { user_id: 'n/a' }, { keys: Object.keys(clean) });
      return Response.json({ ok: true, config: mergeAiConfig(saved), changed: Object.keys(clean) });
    }

    if (action === 'list_flags') {
      const status = ['open', 'actioned', 'dismissed'].includes(String(body?.status || '')) ? String(body.status) : 'open';
      const page = await base44.asServiceRole.entities.AiModerationFlag.filter(
        { status },
        { sort: '-created_date', limit: 100 },
      );
      const rows = page?.items || [];
      const emails = await resolveEmails(base44, rows.map((r: any) => r.owner_user_id));
      return Response.json({
        rows: rows.map((r: any) => ({
          id: r.id,
          source: r.source,
          reason: r.reason,
          feature: r.feature,
          profile_username: r.profile_username || '',
          owner_user_id: r.owner_user_id || '',
          owner_email: emails[r.owner_user_id] || '',
          detail: r.detail || '',
          excerpt: r.excerpt || '',
          conversation_ref: r.conversation_ref || '',
          status: r.status,
          action_taken: r.action_taken || 'none',
          created_date: r.created_date,
          handled_at: r.handled_at || '',
        })),
      });
    }

    if (action === 'resolve_flag') {
      const flagId = String(body?.flag_id || '').trim();
      const decision = String(body?.decision || '').trim();
      if (!flagId || !FLAG_ACTIONS.includes(decision)) {
        return Response.json({ error: 'Unknown flag or decision.' }, { status: 400 });
      }
      const flag = await base44.asServiceRole.entities.AiModerationFlag.get(flagId).catch(() => null);
      if (!flag) return Response.json({ error: 'Not found' }, { status: 404 });

      const actionTaken = decision === 'dismiss'
        ? 'none'
        : decision === 'block'
          ? 'content_blocked'
          : decision === 'warn'
            ? 'user_warned'
            : 'ai_suspended';
      const nowIso = new Date().toISOString();

      await base44.asServiceRole.entities.AiModerationFlag.update(flagId, {
        status: decision === 'dismiss' ? 'dismissed' : 'actioned',
        action_taken: actionTaken,
        handled_by: user.id,
        handled_at: nowIso,
      });

      if (flag.owner_user_id) {
        const { state } = await loadMemberState(base44, flag.owner_user_id);
        await saveMemberState(base44, flag.owner_user_id, {
          open_flags: Math.max(0, Number(state.open_flags || 0) - 1),
        }).catch(() => null);
      }

      if (decision === 'suspend_ai' && flag.owner_user_id) {
        await saveMemberState(base44, flag.owner_user_id, {
          ai_access: 'suspended',
          suspension_reason: String(body?.note || flag.reason || '').slice(0, 300),
          suspended_by: user.id,
          suspended_at: nowIso,
        });
        await writeAdminAudit(base44, user, 'ai_member_suspended', { user_id: flag.owner_user_id }, { flag_id: flagId, reason: flag.reason });
      } else {
        await writeAdminAudit(base44, user, 'ai_flag_actioned', { user_id: flag.owner_user_id || 'n/a' }, { flag_id: flagId, decision });
      }

      return Response.json({ ok: true });
    }

    if (action === 'set_member_state') {
      const targetId = String(body?.user_id || '').trim();
      const decision = String(body?.decision || '').trim();
      if (!targetId || !['suspend', 'restore'].includes(decision)) {
        return Response.json({ error: 'Unknown member or decision.' }, { status: 400 });
      }
      const nowIso = new Date().toISOString();
      if (decision === 'suspend') {
        await saveMemberState(base44, targetId, {
          ai_access: 'suspended',
          suspension_reason: String(body?.reason || '').slice(0, 300),
          suspended_by: user.id,
          suspended_at: nowIso,
        });
        await writeAdminAudit(base44, user, 'ai_member_suspended', { user_id: targetId }, { reason: String(body?.reason || '').slice(0, 200) });
      } else {
        await saveMemberState(base44, targetId, {
          ai_access: 'active',
          suspension_reason: '',
          restored_by: user.id,
          restored_at: nowIso,
        });
        await writeAdminAudit(base44, user, 'ai_member_restored', { user_id: targetId }, {});
      }
      return Response.json({ ok: true });
    }

    if (action === 'list_audit') {
      const page = await base44.asServiceRole.entities.AdminAuditLog.filter(
        { action: { $regex: '^ai_' } },
        { sort: '-created_date', limit: 60 },
      ).catch(() => null);
      return Response.json({
        rows: (page?.items || []).map((r: any) => ({
          id: r.id,
          action: r.action,
          actor_user_id: r.actor_user_id,
          target_user_id: r.target_user_id,
          details: r.details || '',
          created_date: r.created_date,
        })),
      });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}