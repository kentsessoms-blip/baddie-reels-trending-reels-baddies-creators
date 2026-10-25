import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig, SHORTS_ORG_ID } from '../../shared/shortsConfig.ts';
import { REEL_CATEGORY, REEL_STATUS_PUBLISHED } from '../../shared/reels.ts';

// Counts a share of one vibe. The total is denormalized on the reel for display
// (like the tap counter), and the share event row is what keeps it honest: a
// viewer session only ever adds one share to that vibe, so the number cannot be
// inflated by tapping the button again. Share rows carry no ranking weight, so
// they never affect trending.
//
// Only published, enabled vibes are counted — a share of something the public
// cannot open is not a share.

const SURFACES = ['reels_feed', 'share_page', 'action_sheet'];
const DEVICES = ['mobile', 'tablet', 'desktop'];

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const vibeId = String(body?.vibe_id || '');
    if (!vibeId) return Response.json({ error: 'missing_vibe_id' }, { status: 400 });
    const surface = SURFACES.includes(String(body?.surface || '')) ? String(body.surface) : 'reels_feed';

    let user: any = null;
    try {
      user = await base44.auth.me();
    } catch {
      user = null;
    }

    // A malformed id makes the query itself throw, which is another way of
    // saying this vibe does not exist.
    let link: any = null;
    try {
      const rows = await base44.asServiceRole.entities.BaddieLink.filter({ id: vibeId, category: REEL_CATEGORY }, '-created_date', 1);
      link = rows[0] || null;
    } catch {
      return Response.json({ error: 'not_found' }, { status: 404 });
    }
    if (!link) return Response.json({ error: 'not_found' }, { status: 404 });
    if (link.enabled === false) return Response.json({ error: 'unavailable' }, { status: 410 });
    if (link.reel_status !== REEL_STATUS_PUBLISHED) return Response.json({ error: 'unavailable' }, { status: 410 });

    const shares = Number(link.reel_share_count || 0);
    const { config } = await loadShortsConfig(base44);
    const viewerSession = String(body?.viewer_session || user?.id || 'anonymous').slice(0, 80);

    // Without view analytics consent the counter still works; it just cannot be
    // de-duplicated for this viewer.
    if (!config.analytics_enabled) {
      await base44.asServiceRole.entities.BaddieLink.updateMany({ id: vibeId }, { $inc: { reel_share_count: 1 } });
      return Response.json({ counted: true, shares: shares + 1 });
    }

    const key = `share:${vibeId}:${user?.id || 'anonymous'}:${viewerSession}`;
    const existing = await base44.asServiceRole.entities.ShortViewEvent.filter({ dedupe_key: key }, '-created_date', 1);
    if (existing.length) return Response.json({ counted: false, shares });

    await base44.asServiceRole.entities.ShortViewEvent.create({
      organization_id: SHORTS_ORG_ID,
      short_id: vibeId,
      short_creator_user_id: link.created_by_id || '',
      viewer_user_id: user?.id || '',
      viewer_session: viewerSession,
      event_type: 'share',
      weight: 0,
      dedupe_key: key,
      surface,
      device_type: DEVICES.includes(String(body?.device_type || '')) ? body.device_type : undefined,
      consent_basis: 'account_terms',
    });

    await base44.asServiceRole.entities.BaddieLink.updateMany({ id: vibeId }, { $inc: { reel_share_count: 1 } });

    return Response.json({ counted: true, shares: shares + 1 });
  } catch (error: any) {
    console.error('shareVibe failed', error?.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}