import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig, SHORTS_ORG_ID } from '../../shared/shortsConfig.ts';
import { muxConfig } from '../../shared/muxClient.ts';
import { toAdminShort } from '../../shared/shortsView.ts';

// Admin moderation actions — every path is admin-only and append-only audited.
//
// Removal revokes playback promptly (the playback endpoint refuses removed
// content), excludes it from feeds and shares, and keeps only the audit record —
// illicit media is never copied into ordinary logs.
//
// Release gates are enforced HERE, in code: public launch cannot be switched on
// while no approved adult age-assurance provider is configured, and uploads
// cannot be switched on while Mux is unconfigured.

const NUMERIC_KEYS = [
  'min_duration_seconds',
  'max_duration_seconds',
  'max_file_bytes',
  'max_caption_length',
  'max_hashtags',
  'max_tagged_users',
  'daily_upload_limit',
  'concurrent_uploads',
  'max_account_storage_bytes',
  'daily_playback_allowance',
  'monthly_provider_budget_cents',
  'analytics_retention_days',
];
const BOOLEAN_KEYS = [
  'shorts_enabled',
  'uploads_enabled',
  'public_launch_enabled',
  'manual_review_required',
  'ai_review_enabled',
  'age_assurance_required',
  'teen_environment_isolation',
  'analytics_enabled',
];
const STRING_KEYS = ['age_assurance_provider'];
const RESTRICTION_TYPES = ['warn', 'temp_suspension', 'permanent_ban', 'disable_uploading', 'disable_commenting'];
const REPORT_ACTIONS = ['none', 'warned', 'content_removed', 'user_suspended', 'user_banned'];
const ESCALATIONS = ['none', 'takedown_review', 'legal_review', 'law_enforcement_review'];
const ASSURANCE_METHODS = [
  'provider_age_estimation',
  'government_id_check',
  'credit_card_check',
  'government_database_check',
  'manual_admin_attestation',
];

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_authenticated' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || '');
    const reason = String(body?.reason || '').slice(0, 500);
    const { config, record_id: configRecordId } = await loadShortsConfig(base44);
    const cfg = muxConfig();

    const log = async (entry: any) => {
      await base44.asServiceRole.entities.ShortModerationLog.create({
        organization_id: SHORTS_ORG_ID,
        actor_user_id: user.id,
        reason: reason || null,
        ...entry,
      });
    };

    const loadShort = async () => {
      const rows = await base44.asServiceRole.entities.BaddieShort.filter({ id: String(body?.short_id || '') }, '-created_date', 1);
      return rows[0] || null;
    };

    switch (action) {
      case 'approve': {
        const short = await loadShort();
        if (!short) return Response.json({ error: 'not_found' }, { status: 404 });
        if (!short.mux_playback_id) return Response.json({ error: 'no_playable_asset' }, { status: 409 });
        await base44.asServiceRole.entities.BaddieShort.update(short.id, {
          status: 'published',
          moderation_cleared: true,
          approved_by: user.id,
          approved_at: new Date().toISOString(),
          published_at: short.published_at || new Date().toISOString(),
          failure_reason: null,
        });
        await log({ short_id: short.id, target_user_id: short.creator_user_id, action: 'approve_publish', prior_state: short.status, new_state: 'published' });
        return Response.json({ ok: true, status: 'published' });
      }

      case 'reject': {
        const short = await loadShort();
        if (!short) return Response.json({ error: 'not_found' }, { status: 404 });
        await base44.asServiceRole.entities.BaddieShort.update(short.id, {
          status: 'removed',
          moderation_cleared: false,
          removal_reason: reason || 'rejected_in_review',
          removed_by: user.id,
          removed_at: new Date().toISOString(),
        });
        await log({ short_id: short.id, target_user_id: short.creator_user_id, action: 'reject', prior_state: short.status, new_state: 'removed' });
        return Response.json({ ok: true, status: 'removed' });
      }

      case 'remove': {
        const short = await loadShort();
        if (!short) return Response.json({ error: 'not_found' }, { status: 404 });
        await base44.asServiceRole.entities.BaddieShort.update(short.id, {
          status: 'removed',
          moderation_cleared: false,
          removal_reason: reason || 'admin_removed',
          removed_by: user.id,
          removed_at: new Date().toISOString(),
        });
        await log({ short_id: short.id, target_user_id: short.creator_user_id, action: 'remove', prior_state: short.status, new_state: 'removed' });
        return Response.json({ ok: true, status: 'removed', playback_revoked: true });
      }

      case 'restore': {
        const short = await loadShort();
        if (!short) return Response.json({ error: 'not_found' }, { status: 404 });
        // Restore returns content to review rather than straight back to public.
        await base44.asServiceRole.entities.BaddieShort.update(short.id, {
          status: 'pending_review',
          moderation_cleared: false,
          removal_reason: null,
          removed_by: null,
          removed_at: null,
        });
        await log({ short_id: short.id, target_user_id: short.creator_user_id, action: 'restore', prior_state: short.status, new_state: 'pending_review' });
        return Response.json({ ok: true, status: 'pending_review', note: 'Re-approval required before it is public again.' });
      }

      case 'restrict_user': {
        const targetUserId = String(body?.user_id || '');
        const type = String(body?.type || '');
        if (!targetUserId || !RESTRICTION_TYPES.includes(type)) {
          return Response.json({ error: 'invalid_restriction', allowed_types: RESTRICTION_TYPES }, { status: 400 });
        }
        const hours = Number(body?.duration_hours || 0);
        const expiresAt = type === 'temp_suspension' && hours > 0 ? new Date(Date.now() + hours * 3600000).toISOString() : null;
        const row = await base44.asServiceRole.entities.UserRestriction.create({
          organization_id: SHORTS_ORG_ID,
          user_id: targetUserId,
          type,
          reason: reason || null,
          actor_user_id: user.id,
          expires_at: expiresAt,
          active: true,
        });
        await log({ target_user_id: targetUserId, action: type, prior_state: 'none', new_state: 'active', description: reason || null });
        await base44.asServiceRole.entities.AdminAuditLog.create({
          action: `shorts_${type}`,
          target_user_id: targetUserId,
          details: JSON.stringify({ restriction_id: row.id, reason: reason || null, expires_at: expiresAt }),
        });
        return Response.json({ ok: true, restriction_id: row.id, expires_at: expiresAt });
      }

      case 'clear_restriction': {
        const restrictionId = String(body?.restriction_id || '');
        const row = (await base44.asServiceRole.entities.UserRestriction.filter({ id: restrictionId }, '-created_date', 1))[0];
        if (!row) return Response.json({ error: 'not_found' }, { status: 404 });
        await base44.asServiceRole.entities.UserRestriction.update(restrictionId, { active: false });
        await log({ target_user_id: row.user_id, action: 'clear_restriction', prior_state: row.type, new_state: 'none', description: reason || null });
        await base44.asServiceRole.entities.AdminAuditLog.create({
          action: 'shorts_clear_restriction',
          target_user_id: row.user_id,
          details: JSON.stringify({ restriction_id: restrictionId, cleared_type: row.type }),
        });
        return Response.json({ ok: true });
      }

      case 'resolve_report': {
        const reportId = String(body?.report_id || '');
        const status = ['actioned', 'dismissed'].includes(body?.status) ? body.status : null;
        if (!reportId || !status) return Response.json({ error: 'invalid_report_resolution' }, { status: 400 });
        const report = (await base44.asServiceRole.entities.ShortReport.filter({ id: reportId }, '-created_date', 1))[0];
        if (!report) return Response.json({ error: 'not_found' }, { status: 404 });
        const actionTaken = REPORT_ACTIONS.includes(body?.action_taken) ? body.action_taken : 'none';
        const escalation = ESCALATIONS.includes(body?.escalation) ? body.escalation : report.escalation || 'none';
        await base44.asServiceRole.entities.ShortReport.update(reportId, {
          status,
          action_taken: actionTaken,
          escalation,
          handled_by: user.id,
          handled_at: new Date().toISOString(),
        });
        await log({
          short_id: report.short_id,
          target_user_id: report.short_creator_user_id,
          action: `report_${status}`,
          prior_state: report.status,
          new_state: status,
          description: `${report.reason}/${actionTaken}/${escalation}`,
        });
        return Response.json({ ok: true, status, action_taken: actionTaken, escalation });
      }

      case 'update_config': {
        const changes = body?.config || {};
        const patch: any = {};
        for (const key of NUMERIC_KEYS) if (changes[key] !== undefined) patch[key] = Number(changes[key]);
        for (const key of BOOLEAN_KEYS) if (changes[key] !== undefined) patch[key] = changes[key] === true;
        for (const key of STRING_KEYS) if (changes[key] !== undefined) patch[key] = String(changes[key]).slice(0, 60);
        if (!Object.keys(patch).length) return Response.json({ error: 'nothing_to_update' }, { status: 400 });

        const nextPublic = patch.public_launch_enabled ?? config.public_launch_enabled;
        const nextProvider = patch.age_assurance_provider ?? config.age_assurance_provider;
        const nextUploads = patch.uploads_enabled ?? config.uploads_enabled;

        if (nextPublic && nextProvider === 'none') {
          return Response.json({ error: 'age_assurance_required_before_public_launch' }, { status: 409 });
        }
        if (nextUploads && !cfg.fullyConfigured) {
          return Response.json({ error: 'mux_not_configured', missing_secrets: cfg.missing }, { status: 409 });
        }

        patch.updated_by = user.id;
        if (configRecordId) {
          await base44.asServiceRole.entities.ShortsConfig.update(configRecordId, patch);
        } else {
          await base44.asServiceRole.entities.ShortsConfig.create({ organization_id: SHORTS_ORG_ID, config_key: 'baddie_shorts', ...patch });
        }
        await log({
          action: 'update_config',
          prior_state: JSON.stringify({
            shorts_enabled: config.shorts_enabled,
            uploads_enabled: config.uploads_enabled,
            public_launch_enabled: config.public_launch_enabled,
          }),
          new_state: JSON.stringify(patch),
          description: reason || null,
        });
        const fresh = await loadShortsConfig(base44);
        return Response.json({ ok: true, config: fresh.config });
      }

      case 'add_tester': {
        const targetUserId = String(body?.user_id || '');
        if (!targetUserId) return Response.json({ error: 'missing_user_id' }, { status: 400 });
        const row = await base44.asServiceRole.entities.ShortsTester.create({
          organization_id: SHORTS_ORG_ID,
          user_id: targetUserId,
          user_email: String(body?.user_email || '').slice(0, 200) || null,
          adult_assured: body?.adult_assured === true,
          enabled: true,
          note: reason || null,
        });
        await log({ target_user_id: targetUserId, action: 'add_tester', prior_state: 'none', new_state: 'enabled', description: reason || null });
        return Response.json({ ok: true, tester_id: row.id });
      }

      case 'remove_tester': {
        const testerId = String(body?.tester_id || '');
        if (!testerId) return Response.json({ error: 'missing_tester_id' }, { status: 400 });
        await base44.asServiceRole.entities.ShortsTester.delete(testerId);
        await log({ action: 'remove_tester', target_user_id: testerId, prior_state: 'enabled', new_state: 'removed' });
        return Response.json({ ok: true });
      }

      case 'set_adult_assurance': {
        const targetUserId = String(body?.user_id || '');
        const status = ['pending', 'approved', 'rejected', 'revoked'].includes(body?.status) ? body.status : null;
        const method = ASSURANCE_METHODS.includes(body?.method) ? body.method : null;
        if (!targetUserId || !status || !method) return Response.json({ error: 'invalid_assurance' }, { status: 400 });
        const existing = await base44.asServiceRole.entities.ShortsAdultAssurance.filter({ user_id: targetUserId }, '-created_date', 1);
        const payload = {
          organization_id: SHORTS_ORG_ID,
          user_id: targetUserId,
          status,
          method,
          provider_name: String(body?.provider_name || '').slice(0, 120) || null,
          provider_reference: String(body?.provider_reference || '').slice(0, 200) || null,
          assured_at: status === 'approved' ? new Date().toISOString() : null,
          expires_at: body?.expires_at ? String(body.expires_at) : null,
          reviewed_by: user.id,
          note: reason || null,
        };
        if (existing.length) {
          await base44.asServiceRole.entities.ShortsAdultAssurance.update(existing[0].id, payload);
        } else {
          await base44.asServiceRole.entities.ShortsAdultAssurance.create(payload);
        }
        await log({ target_user_id: targetUserId, action: `adult_assurance_${status}`, prior_state: existing[0]?.status || 'none', new_state: status, description: method });
        return Response.json({ ok: true, status, method });
      }

      case 'get_short': {
        const short = await loadShort();
        if (!short) return Response.json({ error: 'not_found' }, { status: 404 });
        return Response.json({ short: toAdminShort(short) });
      }

      default:
        return Response.json({ error: 'invalid_action' }, { status: 400 });
    }
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}