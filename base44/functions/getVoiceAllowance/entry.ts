import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { findProfileForUser, entitlementFor } from '../../shared/premiumTrial.ts';
import { loadVoiceConfig, loadOrCreateAllowance, remainingSeconds, formatMinutes, currentBillingPeriod, isVoiceAvailable, tierIncludedSeconds } from '../../shared/voiceAllowance.ts';

// Owner- or visitor-facing: reads the remaining voice allowance for a profile.
// The allowance is the HOST profile's shared monthly budget — not the visitor's.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const profileId = String(body?.profile_id || '');
    if (!profileId) return Response.json({ error: 'profile_id required' }, { status: 400 });

    const profile = await base44.asServiceRole.entities.BaddieProfile.get(profileId).catch(() => null);
    if (!profile) return Response.json({ error: 'Profile not found' }, { status: 404 });

    const entitlement = await entitlementFor(base44, {
      userId: profile.created_by_id || '',
      profile,
    });

    const voiceConfig = await loadVoiceConfig(base44);
    const period = currentBillingPeriod(profile);
    const includedSeconds = tierIncludedSeconds(voiceConfig, entitlement.plan);
    // Always create/load an allowance — free users can hold purchased top-up
    // minutes even though their included allotment is 0.
    const allowance = await loadOrCreateAllowance(base44, profileId, profile.created_by_id || '', period.start, period.end, includedSeconds);

    return Response.json({
      profile_id: profileId,
      voice_available: isVoiceAvailable(voiceConfig),
      voice_status_label: isVoiceAvailable(voiceConfig) ? 'Available' : 'Coming soon',
      remaining_seconds: remainingSeconds(allowance),
      remaining_label: formatMinutes(remainingSeconds(allowance)),
      included_seconds: allowance?.seconds_included || 0,
      purchased_seconds: allowance?.seconds_purchased || 0,
      used_seconds: allowance?.seconds_used || 0,
      reset_at: allowance?.reset_at || period.resetAt,
      host_premium: entitlement.premium,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}