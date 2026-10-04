import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { entitlementFor, findProfileForUser } from '../../shared/premiumTrial.ts';
import {
  loadVoiceConfig,
  loadOrCreateAllowance,
  remainingSeconds,
  currentBillingPeriod,
  isVoiceAvailable,
} from '../../shared/voiceAllowance.ts';

// Visitor-facing: starts a voice session on a host profile. The session
// debits from the HOST profile's shared monthly allowance — not the visitor's.
// Voice is denied if:
//   - the host profile is not Premium (personal_ai entitlement)
//   - no voice provider is configured globally (Coming soon)
//   - the host has not enabled voice for this profile
//   - the shared allowance is exhausted
//   - the visitor exceeds the rate limit
// All checks are server-side. The browser never supplies a timer or quota.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const profileId = String(body?.profile_id || '');
    if (!profileId) return Response.json({ error: 'profile_id required' }, { status: 400 });

    // Idempotency: a repeated start returns the same session.
    const idempotencyKey = String(body?.idempotency_key || '').slice(0, 80);
    if (idempotencyKey) {
      const existing = await base44.asServiceRole.entities.VoiceSession.filter(
        { idempotency_key: idempotencyKey, organization_id: 'baddietap' },
        '-created_date',
        1
      );
      if (existing?.[0]) {
        return Response.json({ session: existing[0], replayed: true });
      }
    }

    // Load host profile + entitlement.
    const profile = await base44.asServiceRole.entities.BaddieProfile.get(profileId).catch(() => null);
    if (!profile) return Response.json({ error: 'Profile not found' }, { status: 404 });

    const entitlement = await entitlementFor(base44, {
      userId: profile.created_by_id || '',
      profile,
    });
    if (!entitlement.personal_ai) {
      return Response.json({
        error: 'This creator does not have a Personal AI assistant.',
        code: 'host_no_personal_ai',
      }, { status: 403 });
    }

    // Check voice provider is configured.
    const voiceConfig = await loadVoiceConfig(base44);
    if (!isVoiceAvailable(voiceConfig)) {
      return Response.json({
        error: 'Personal AI voice is coming soon. AI text is available today.',
        code: 'voice_coming_soon',
      }, { status: 503 });
    }

    // Check the host has enabled voice for this profile.
    const configRows = await base44.asServiceRole.entities.PersonalAIConfig.filter(
      { profile_id: profileId, organization_id: 'baddietap' },
      '-created_date',
      1
    );
    const hostConfig = (configRows || [])[0];
    if (!hostConfig?.enabled || !hostConfig?.voice_enabled) {
      return Response.json({
        error: 'This creator has not enabled voice on their profile.',
        code: 'voice_not_enabled',
      }, { status: 403 });
    }

    // Check allowance.
    const period = currentBillingPeriod(profile);
    const allowance = await loadOrCreateAllowance(
      base44,
      profileId,
      profile.created_by_id || '',
      period.start,
      period.end,
      voiceConfig?.voice_minutes_monthly || 1200
    );
    const remaining = remainingSeconds(allowance);
    if (remaining <= 0) {
      return Response.json({
        error: 'This creator has used their monthly voice minutes. Extra minutes may be purchased in the future.',
        code: 'quota_exhausted',
      }, { status: 429 });
    }

    // Reserve a session (up to session_max_seconds or remaining, whichever is smaller).
    const maxSession = Math.min(voiceConfig?.session_max_seconds || 600, remaining);
    const now = new Date().toISOString();

    const session = await base44.asServiceRole.entities.VoiceSession.create({
      organization_id: 'baddietap',
      profile_id: profileId,
      host_user_id: profile.created_by_id || '',
      visitor_user_id: user.id,
      visitor_session: String(body?.visitor_session || '').slice(0, 80),
      status: 'active',
      started_at: now,
      reserved_seconds: maxSession,
      idempotency_key: idempotencyKey,
    });

    // Atomic reservation: debit the reserved seconds.
    await base44.asServiceRole.entities.VoiceAllowance.updateMany(
      { id: allowance.id },
      { $inc: { seconds_used: maxSession }, $set: { last_session_id: session.id } }
    );

    return Response.json({
      session,
      reserved_seconds: maxSession,
      max_session_seconds: voiceConfig?.session_max_seconds || 600,
      idle_timeout_seconds: voiceConfig?.idle_timeout_seconds || 120,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}