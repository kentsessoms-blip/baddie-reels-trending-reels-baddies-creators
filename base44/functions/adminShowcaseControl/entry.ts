import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  ORGANIZATION_ID,
  SHOWCASE_STATUS,
  asArray,
  clampLimit,
  normalizeCountryCode,
} from '../../shared/showcase.ts';

// Admin control surface for discovery. Every mutation is role-checked, scoped
// to this organization, and written to the audit log with actor/time/org,
// target, prior state, new state and a reason.
//
// Admin approval is deliberately separate from member opt-in: an approved card
// still disappears from every feed the moment consent is withdrawn or the
// profile stops being public.

const ACTIONS = ['list', 'stats', 'approve', 'hide', 'suspend', 'restore', 'feature', 'unfeature', 'pin', 'unpin', 'set_order', 'sync_verified', 'save_config'];
const CONFIG_FIELDS = [
  'showcase_enabled', 'trending_enabled', 'audience_metrics_enabled', 'college_collections_enabled',
  'competition_state', 'voting_open', 'public_leaderboard_enabled', 'competition_key',
  'competition_starts_at', 'competition_ends_at', 'competition_terms_url', 'baddestbaddie_url',
  'competition_entry_enabled', 'min_trending_signals', 'trending_window_days',
];

async function audit(base44: any, user: any, action: string, targetUserId: string | null, prior: string, next: string, reason: string) {
  try {
    await base44.asServiceRole.entities.AdminAuditLog.create({
      action,
      target_user_id: targetUserId || user.id,
      details: JSON.stringify({
        organization_id: ORGANIZATION_ID,
        actor_user_id: user.id,
        actor_email: user.email || '',
        prior_state: prior,
        new_state: next,
        reason: String(reason || '').slice(0, 300),
      }),
      description: `BaddieLink discovery: ${action}`,
    });
  } catch {
    // The mutation itself already succeeded; a failed audit write must be visible in logs.
    console.error('showcase audit write failed', action);
  }
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const action = ACTIONS.includes(body?.action) ? body.action : 'list';

    if (action === 'list') {
      const query: Record<string, any> = { organization_id: ORGANIZATION_ID };
      if (['draft', 'pending_review', 'approved', 'hidden', 'suspended'].includes(body?.status)) query.showcase_status = body.status;
      if (body?.opt_in === true) query.discovery_opt_in = true;
      if (body?.opt_in === false) query.discovery_opt_in = false;
      const code = body?.country_code ? normalizeCountryCode(body.country_code) : null;
      if (code) query.country_code = code;
      const limit = clampLimit(body?.limit, 25, 50);
      const offset = Math.max(0, Number(body?.offset) || 0);
      const rows = asArray(await base44.asServiceRole.entities.ShowcaseProfile.filter(query, '-updated_date', 200));
      return Response.json({
        rows: rows.slice(offset, offset + limit),
        total: rows.length,
        has_more: rows.length > offset + limit,
        next_offset: rows.length > offset + limit ? offset + limit : null,
      });
    }

    if (action === 'stats') {
      const [pending, approved, hidden, suspended] = await Promise.all([
        base44.asServiceRole.entities.ShowcaseProfile.count({ organization_id: ORGANIZATION_ID, showcase_status: SHOWCASE_STATUS.PENDING }),
        base44.asServiceRole.entities.ShowcaseProfile.count({ organization_id: ORGANIZATION_ID, showcase_status: SHOWCASE_STATUS.APPROVED, discovery_opt_in: true }),
        base44.asServiceRole.entities.ShowcaseProfile.count({ organization_id: ORGANIZATION_ID, showcase_status: SHOWCASE_STATUS.HIDDEN }),
        base44.asServiceRole.entities.ShowcaseProfile.count({ organization_id: ORGANIZATION_ID, showcase_status: SHOWCASE_STATUS.SUSPENDED }),
      ]);
      return Response.json({ pending, live: approved, hidden, suspended });
    }

    if (action === 'save_config') {
      const patch: Record<string, any> = {};
      for (const key of CONFIG_FIELDS) {
        if (body?.config && Object.prototype.hasOwnProperty.call(body.config, key)) patch[key] = body.config[key];
      }
      if (!Object.keys(patch).length) return Response.json({ error: 'Nothing to update' }, { status: 400 });
      if (patch.voting_open === true && patch.competition_state !== 'open') {
        return Response.json({ error: 'Voting can only open once the competition state is open.' }, { status: 400 });
      }
      patch.updated_by = user.id;
      patch.organization_id = ORGANIZATION_ID;
      patch.config_key = 'showcase';
      const rows = asArray(await base44.asServiceRole.entities.ShowcaseConfig.filter({ config_key: 'showcase' }, '-updated_date', 1));
      const saved = rows[0]
        ? await base44.asServiceRole.entities.ShowcaseConfig.update(rows[0].id, patch)
        : await base44.asServiceRole.entities.ShowcaseConfig.create(patch);
      await audit(base44, user, 'update_showcase_config', null, rows[0] ? 'configured' : 'defaults', JSON.stringify(patch).slice(0, 300), body?.reason || '');
      return Response.json({ config: saved });
    }

    const rowId = String(body?.id || '').trim();
    if (!rowId) return Response.json({ error: 'Missing record id' }, { status: 400 });
    const record = await base44.asServiceRole.entities.ShowcaseProfile.get(rowId);
    if (!record) return Response.json({ error: 'Record not found' }, { status: 404 });
    if (record.organization_id && record.organization_id !== ORGANIZATION_ID) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const next: Record<string, any> = {};
    const reason = String(body?.reason || '').slice(0, 300);

    if (action === 'approve') {
      if (record.discovery_opt_in !== true) return Response.json({ error: 'Member has not opted in.' }, { status: 400 });
      next.showcase_status = SHOWCASE_STATUS.APPROVED;
      next.reviewed_by = user.id;
      next.reviewed_at = new Date().toISOString();
      next.review_note = reason;
      next.suspended_reason = '';
    } else if (action === 'hide') {
      next.showcase_status = SHOWCASE_STATUS.HIDDEN;
      next.reviewed_by = user.id;
      next.reviewed_at = new Date().toISOString();
      next.review_note = reason;
    } else if (action === 'suspend') {
      next.showcase_status = SHOWCASE_STATUS.SUSPENDED;
      next.suspended_reason = reason;
      next.competition_enrolled = false;
      next.reviewed_by = user.id;
      next.reviewed_at = new Date().toISOString();
    } else if (action === 'restore') {
      next.showcase_status = record.discovery_opt_in === true ? SHOWCASE_STATUS.APPROVED : SHOWCASE_STATUS.DRAFT;
      next.suspended_reason = '';
      next.reviewed_by = user.id;
      next.reviewed_at = new Date().toISOString();
    } else if (action === 'feature') {
      next.featured = true;
    } else if (action === 'unfeature') {
      next.featured = false;
    } else if (action === 'pin') {
      next.pinned = true;
    } else if (action === 'unpin') {
      next.pinned = false;
    } else if (action === 'set_order') {
      const order = Number(body?.display_order);
      if (!Number.isFinite(order) || Math.abs(order) > 100000) return Response.json({ error: 'Invalid display order' }, { status: 400 });
      next.display_order = Math.round(order);
    } else if (action === 'sync_verified') {
      // Verification is never handed out as a prize: it needs evidence, and the
      // evidence note is stored on the audit entry.
      const evidence = String(body?.evidence || '').trim();
      if (evidence.length < 8) return Response.json({ error: 'Verification needs a substantiated evidence note.' }, { status: 400 });
      if (typeof body?.verified !== 'boolean') return Response.json({ error: 'Set verified true or false.' }, { status: 400 });
      next.verified = body.verified;
      next.review_note = evidence.slice(0, 300);
    }

    if (!Object.keys(next).length) return Response.json({ error: 'Unsupported action' }, { status: 400 });

    const updated = await base44.asServiceRole.entities.ShowcaseProfile.update(rowId, next);
    await audit(
      base44,
      user,
      action,
      record.user_id,
      `${record.showcase_status || 'draft'}${record.featured ? '/featured' : ''}${record.verified ? '/verified' : ''}`,
      `${updated.showcase_status || 'draft'}${updated.featured ? '/featured' : ''}${updated.verified ? '/verified' : ''}`,
      body?.evidence ? String(body.evidence).slice(0, 120) : reason
    );
    return Response.json({ row: updated });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}