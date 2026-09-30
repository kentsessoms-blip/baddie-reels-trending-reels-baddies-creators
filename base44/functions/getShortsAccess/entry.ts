import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig, publicConfigView } from '../../shared/shortsConfig.ts';
import { getShortsEntitlement, entitlementView } from '../../shared/shortsAccess.ts';
import { getUsageRow } from '../../shared/shortsQuota.ts';
import { muxConfig } from '../../shared/muxClient.ts';
import { toOwnerShort } from '../../shared/shortsView.ts';

// Single source of truth the Shorts UI reads on load: real access decision,
// real limits, real provider configuration state, and the creator's own
// pipeline status. Nothing here is optimistic.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    let user: any = null;
    try {
      user = await base44.auth.me();
    } catch {
      user = null;
    }

    const { config } = await loadShortsConfig(base44);
    const cfg = muxConfig();
    const entitlement = await getShortsEntitlement(base44, user, config);
    const usage = user?.id ? await getUsageRow(base44, user.id) : null;

    let myShorts: any[] = [];
    if (user?.id && (entitlement.isAdmin || entitlement.isTester)) {
      const rows = await base44.asServiceRole.entities.BaddieShort.filter(
        { creator_user_id: user.id },
        '-created_date',
        10
      );
      myShorts = rows.map(toOwnerShort);
    }

    const blockingReasons: string[] = [];
    if (!config.shorts_enabled) blockingReasons.push('Feature master switch is off.');
    if (!config.uploads_enabled) blockingReasons.push('Uploads are disabled.');
    if (config.manual_review_required) blockingReasons.push('Every upload requires manual review before it can be public.');
    if (config.age_assurance_required && config.age_assurance_provider === 'none') {
      blockingReasons.push('No approved adult age-assurance mechanism is integrated, so general public launch stays disabled.');
    }
    if (!cfg.fullyConfigured) blockingReasons.push(`Mux configuration incomplete (missing: ${cfg.missing.join(', ')}).`);
    if (Number(config.monthly_provider_spend_cents || 0) >= Number(config.monthly_provider_budget_cents || 0)) {
      blockingReasons.push('Estimated provider budget reached — owner review required before more uploads.');
    }

    return Response.json({
      authenticated: !!user,
      entitlement: entitlementView(entitlement),
      config: publicConfigView(config),
      quota: {
        uploads_today: Number(usage?.uploads || 0),
        playback_sessions_today: Number(usage?.playback_sessions || 0),
        daily_upload_limit: Number(config.daily_upload_limit),
        daily_playback_allowance: Number(config.daily_playback_allowance),
        concurrent_uploads: Number(config.concurrent_uploads),
        max_account_storage_bytes: Number(config.max_account_storage_bytes),
      },
      mux: {
        configured: cfg.fullyConfigured,
        api_configured: cfg.apiConfigured,
        playback_configured: cfg.playbackConfigured,
        webhook_configured: cfg.webhookConfigured,
        missing: cfg.missing,
      },
      my_shorts: myShorts,
      blocking_reasons: blockingReasons,
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}