import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig, SHORTS_ORG_ID } from '../../shared/shortsConfig.ts';
import { getShortsEntitlement } from '../../shared/shortsAccess.ts';

// Reporting is available to any eligible viewer for every video.
// Reports land in the admin Reported Videos queue; they never auto-remove
// content, because no automated detection exists.

const REASONS = [
  'sexual_content',
  'harassment',
  'violence',
  'hate',
  'spam_scam',
  'copyright',
  'impersonation',
  'underage_safety',
  'other',
];

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { config } = await loadShortsConfig(base44);
    const entitlement = await getShortsEntitlement(base44, user, config);
    if (!entitlement.allowed) return Response.json({ error: entitlement.reason }, { status: 403 });

    const shortId = String(body?.short_id || '');
    const reason = String(body?.reason || '');
    if (!shortId || !REASONS.includes(reason)) {
      return Response.json({ error: 'invalid_report', allowed_reasons: REASONS }, { status: 400 });
    }

    const short = (await base44.asServiceRole.entities.BaddieShort.filter({ id: shortId }, '-created_date', 1))[0];
    if (!short) return Response.json({ error: 'not_found' }, { status: 404 });

    const duplicate = await base44.asServiceRole.entities.ShortReport.filter(
      { short_id: shortId, reporter_user_id: user.id, reason, status: 'open' },
      '-created_date',
      1
    );
    if (duplicate.length) return Response.json({ reported: true, duplicate: true });

    await base44.asServiceRole.entities.ShortReport.create({
      organization_id: SHORTS_ORG_ID,
      short_id: shortId,
      short_code: short.short_code || null,
      short_creator_user_id: short.creator_user_id,
      reporter_user_id: user.id,
      reason,
      detail: String(body?.detail || '').slice(0, 1000) || null,
      status: 'open',
      action_taken: 'none',
      escalation: reason === 'copyright' || reason === 'underage_safety' ? 'takedown_review' : 'none',
    });
    await base44.asServiceRole.entities.BaddieShort.updateMany({ id: shortId }, { $inc: { reported_count: 1 } });

    return Response.json({ reported: true });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}