import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { entitlementFor, findProfileForUser } from '../../shared/premiumTrial.ts';
import { loadVoiceConfig, loadOrCreateAllowance, remainingSeconds, formatMinutes, currentBillingPeriod, voiceReadinessReport, isVoiceAvailable } from '../../shared/voiceAllowance.ts';

// Owner-facing: reads the per-profile Personal AI configuration, voice
// allowance, voice provider readiness, and entitlement. Free owners see a
// clear "upgrade to Premium" message — they cannot enable the assistant.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const profile = await findProfileForUser(base44, user.id, body?.profile_id);
    if (!profile) return Response.json({ error: 'Profile not found' }, { status: 404 });

    const entitlement = await entitlementFor(base44, { userId: user.id, profile });

    // Load existing config or return defaults.
    const configRows = await base44.asServiceRole.entities.PersonalAIConfig.filter(
      { profile_id: profile.id, organization_id: 'baddietap' },
      '-created_date',
      1
    );
    const config = (configRows || [])[0] || {
      enabled: false,
      assistant_name: 'Jasmine',
      approved_knowledge_keys: [],
      custom_faq: [],
      permitted_link_sources: ['social', 'contact'],
      collect_leads: true,
      voice_enabled: false,
      voice_provider_id: '',
    };

    // Load voice config + allowance.
    const voiceConfig = await loadVoiceConfig(base44);
    const period = currentBillingPeriod(profile);
    const allowance = entitlement.premium
      ? await loadOrCreateAllowance(base44, profile.id, user.id, period.start, period.end, voiceConfig?.voice_minutes_monthly || 1200)
      : null;

    return Response.json({
      entitlement: {
        premium: entitlement.premium,
        source: entitlement.source,
        personal_ai: entitlement.personal_ai,
        voice_minutes_monthly: entitlement.voice_minutes_monthly,
      },
      config: {
        id: config.id || null,
        enabled: config.enabled || false,
        assistant_name: config.assistant_name || 'Jasmine',
        approved_knowledge_keys: config.approved_knowledge_keys || [],
        custom_faq: config.custom_faq || [],
        permitted_link_sources: config.permitted_link_sources || ['social', 'contact'],
        collect_leads: config.collect_leads !== false,
        voice_enabled: config.voice_enabled || false,
        voice_provider_id: config.voice_provider_id || '',
      },
      voice: {
        available: isVoiceAvailable(voiceConfig),
        status_label: isVoiceAvailable(voiceConfig) ? 'Available' : 'Coming soon',
        remaining_seconds: remainingSeconds(allowance),
        remaining_label: formatMinutes(remainingSeconds(allowance)),
        included_seconds: allowance?.seconds_included || 1200,
        used_seconds: allowance?.seconds_used || 0,
        reset_at: allowance?.reset_at || period.resetAt,
        readiness: voiceReadinessReport(voiceConfig),
      },
      // Extra-minute packs: none are purchasable until approved.
      minute_packs_available: false,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}