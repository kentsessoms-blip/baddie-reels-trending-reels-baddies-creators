import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { entitlementFor, findProfileForUser } from '../../shared/premiumTrial.ts';
import { loadVoiceConfig, isVoiceAvailable } from '../../shared/voiceAllowance.ts';

// Owner-facing: saves the per-profile Personal AI configuration. The server
// verifies Premium entitlement before persisting — a Free owner cannot enable
// the assistant. Voice can only be opted in if a provider is configured
// globally; otherwise voice_enabled is forced to false.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const profile = await findProfileForUser(base44, user.id, body?.profile_id);
    if (!profile) return Response.json({ error: 'Profile not found' }, { status: 404 });

    const entitlement = await entitlementFor(base44, { userId: user.id, profile });
    if (!entitlement.personal_ai) {
      return Response.json({
        error: 'Personal AI is a Premium feature. Upgrade to BaddieLink Premium to configure your assistant.',
        code: 'free_no_personal_ai',
      }, { status: 403 });
    }

    // Validate and bound inputs.
    const enabled = body?.enabled === true;
    const assistantName = String(body?.assistant_name || 'Jasmine').slice(0, 40) || 'Jasmine';
    const approvedKeys = Array.isArray(body?.approved_knowledge_keys)
      ? body.approved_knowledge_keys.filter((k: any) => typeof k === 'string').slice(0, 50)
      : [];
    const customFaq = Array.isArray(body?.custom_faq)
      ? body.custom_faq
          .filter((f: any) => f && typeof f.q === 'string' && typeof f.a === 'string')
          .slice(0, 20)
          .map((f: any) => ({ q: String(f.q).slice(0, 300), a: String(f.a).slice(0, 1000) }))
      : [];
    const permittedSources = Array.isArray(body?.permitted_link_sources)
      ? body.permitted_link_sources.filter((s: any) =>
          ['social', 'contact', 'booking', 'store', 'payment', 'promo'].includes(s)
        )
      : ['social', 'contact'];

    // Voice: only allow opt-in if a provider is configured.
    const voiceConfig = await loadVoiceConfig(base44);
    const voiceAvailable = isVoiceAvailable(voiceConfig);
    const voiceEnabled = body?.voice_enabled === true && voiceAvailable;
    const voiceProviderId = String(body?.voice_provider_id || '').slice(0, 80);

    // Load existing config.
    const rows = await base44.asServiceRole.entities.PersonalAIConfig.filter(
      { profile_id: profile.id, organization_id: 'baddietap' },
      '-created_date',
      1
    );
    const existing = (rows || [])[0];

    const payload = {
      organization_id: 'baddietap',
      user_id: user.id,
      profile_id: profile.id,
      enabled,
      assistant_name: assistantName,
      approved_knowledge_keys: approvedKeys,
      custom_faq: customFaq,
      permitted_link_sources: permittedSources,
      collect_leads: body?.collect_leads !== false,
      voice_enabled: voiceEnabled,
      voice_provider_id: voiceProviderId,
      updated_by: user.id,
    };

    let saved;
    if (existing) {
      saved = await base44.asServiceRole.entities.PersonalAIConfig.update(existing.id, payload);
    } else {
      saved = await base44.asServiceRole.entities.PersonalAIConfig.create(payload);
    }

    return Response.json({
      ok: true,
      config: {
        id: saved.id,
        enabled: saved.enabled,
        assistant_name: saved.assistant_name,
        approved_knowledge_keys: saved.approved_knowledge_keys,
        custom_faq: saved.custom_faq,
        permitted_link_sources: saved.permitted_link_sources,
        collect_leads: saved.collect_leads !== false,
        voice_enabled: saved.voice_enabled,
        voice_provider_id: saved.voice_provider_id,
      },
      voice_available: voiceAvailable,
      voice_status_label: voiceAvailable ? 'Available' : 'Coming soon',
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}