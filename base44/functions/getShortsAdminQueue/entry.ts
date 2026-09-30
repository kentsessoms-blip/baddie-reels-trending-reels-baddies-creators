import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig } from '../../shared/shortsConfig.ts';
import { muxConfig } from '../../shared/muxClient.ts';
import { toAdminShort } from '../../shared/shortsView.ts';

// Admin moderation queue reads. Admin-only, verified server-side.

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_authenticated' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'forbidden' }, { status: 403 });

    const { config } = await loadShortsConfig(base44);
    const cfg = muxConfig();

    const [pending, reported, removed, restrictions, testers, assured, logs] = await Promise.all([
      base44.asServiceRole.entities.BaddieShort.filter({ status: 'pending_review' }, '-created_date', 50),
      base44.asServiceRole.entities.ShortReport.filter({ status: 'open' }, '-created_date', 50),
      base44.asServiceRole.entities.BaddieShort.filter({ status: 'removed' }, '-modified_date', 50),
      base44.asServiceRole.entities.UserRestriction.filter({ active: true }, '-created_date', 100),
      base44.asServiceRole.entities.ShortsTester.list('-created_date', 100),
      base44.asServiceRole.entities.ShortsAdultAssurance.list('-created_date', 100),
      base44.asServiceRole.entities.ShortModerationLog.list('-created_date', 100),
    ]);

    const restrictedUserIds = Array.from(new Set(restrictions.map((r: any) => r.user_id))).filter(Boolean);

    return Response.json({
      config,
      provider: {
        configured: cfg.fullyConfigured,
        api_configured: cfg.apiConfigured,
        playback_configured: cfg.playbackConfigured,
        webhook_configured: cfg.webhookConfigured,
        missing_secrets: cfg.missing,
      },
      release_gates: {
        manual_review_required: !!config.manual_review_required,
        age_assurance_provider: config.age_assurance_provider,
        public_launch_enabled: !!config.public_launch_enabled,
        public_launch_blocked: config.age_assurance_provider === 'none',
      },
      pending: pending.map(toAdminShort),
      reported,
      removed: removed.map(toAdminShort),
      restrictions,
      suspended_user_ids: restrictedUserIds,
      testers,
      adult_assurance: assured,
      logs,
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}