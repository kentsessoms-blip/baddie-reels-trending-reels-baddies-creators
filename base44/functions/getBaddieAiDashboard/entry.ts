import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { entitlementFor, findProfileForUser } from '../../shared/premiumTrial.ts';
import { ensureAiConfig, loadMemberState, loadAssistantConfig, featureEnabled } from '../../shared/aiConfig.ts';
import { meterFor } from '../../shared/aiUsage.ts';

// Owner-facing read for the Baddie AI panel: the credit meter, which features
// are switched on, the receptionist's own state, and the member's PRIVATE AI
// history. Only the calling member's own conversations are returned.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const profile = await findProfileForUser(base44, user.id, body?.profile_id);
    if (!profile) return Response.json({ error: 'Profile not found' }, { status: 404 });

    const { config } = await ensureAiConfig(base44);
    const entitlement = await entitlementFor(base44, { userId: user.id, profile });
    const { state, row: stateRow } = await loadMemberState(base44, user.id);
    const meter = await meterFor(base44, { userId: user.id, entitlement, config });

    const featureKeys = ['bio', 'captions', 'events', 'receptionist'];
    const features: Record<string, { enabled: boolean; locked: boolean }> = {};
    for (const key of featureKeys) {
      features[key] = {
        enabled: featureEnabled(config, key),
        locked: !entitlement.premium || !featureEnabled(config, key),
      };
    }

    const assistant = await loadAssistantConfig(base44, profile.id);

    const page = await base44.asServiceRole.entities.AiConversation.filter(
      { user_id: user.id },
      { sort: '-last_message_at', limit: 30 },
    ).catch(() => null);
    const conversations = (page?.items || []).map((row: any) => ({
      id: row.id,
      feature: row.feature,
      title: row.title,
      message_count: row.message_count || (row.messages || []).length,
      last_message_at: row.last_message_at || row.created_date,
      approved_applied: !!row.approved_applied,
      messages: (row.messages || []).slice(-6).map((m: any) => ({
        role: m?.role === 'assistant' ? 'assistant' : 'user',
        content: String(m?.content || '').slice(0, 1200),
        ts: m?.ts || '',
      })),
    }));

    return Response.json({
      entitlement: {
        premium: entitlement.premium,
        source: entitlement.source,
        plan_label: entitlement.plan_label,
      },
      meter,
      limits: {
        premium_monthly_actions: config.premium_monthly_actions,
        free_monthly_actions: config.free_monthly_actions,
        warn_threshold_percent: config.warn_threshold_percent,
        member_actions_per_hour: config.member_actions_per_hour,
        member_actions_per_day: config.member_actions_per_day,
        cheap_model: config.cheap_model,
        strong_model: config.strong_model,
      },
      features,
      member_state: {
        ai_access: state.ai_access,
        suspension_reason: state.suspension_reason,
        events_consent: state.events_consent,
        events_consent_at: stateRow?.events_consent_at || null,
        open_flags: state.open_flags,
      },
      events: {
        consent_required: !!config.require_events_consent,
        consent: state.events_consent,
        external_enabled: config.events_api_enabled !== false,
        endpoint: config.events_api_url,
      },
      receptionist: {
        enabled: !!assistant,
        assistant_name: assistant?.assistant_name || 'Jasmine',
        collect_leads: assistant ? assistant.collect_leads !== false : false,
        collect_leads_allowed: config.receptionist_collect_leads !== false,
        profile_username: profile.username,
        profile_public: (profile.visibility || 'paused') === 'public',
      },
      conversations,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}