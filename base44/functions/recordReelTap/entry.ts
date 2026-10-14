import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig, SHORTS_ORG_ID } from '../../shared/shortsConfig.ts';
import { dedupeKey } from '../../shared/shortsRanking.ts';
import { REEL_CATEGORY, REEL_STATUS_PUBLISHED, REEL_TAP_WEIGHT } from '../../shared/reels.ts';

// Records a Reels card tap. Called from the profile strip (surface "profile")
// and from the public Reels feed (surface "reels_feed") — this is the signal the
// trending tab and later analytics are built on.
//
// One row per (reel, viewer session, tap) at most, and the ranking weight comes
// from the shared server module, never from the client.

const SURFACES = ['profile', 'reels_feed'];
const DEVICES = ['mobile', 'tablet', 'desktop'];

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const reelId = String(body?.reel_id || '');
    if (!reelId) return Response.json({ error: 'missing_reel_id' }, { status: 400 });
    const surface = SURFACES.includes(String(body?.surface || '')) ? String(body.surface) : 'profile';

    let user: any = null;
    try {
      user = await base44.auth.me();
    } catch {
      user = null;
    }

    const { config } = await loadShortsConfig(base44);

    const rows = await base44.asServiceRole.entities.BaddieLink.filter({ id: reelId, category: REEL_CATEGORY }, '-created_date', 1);
    const reel = rows[0];
    if (!reel) return Response.json({ error: 'not_found' }, { status: 404 });
    if (reel.enabled === false) return Response.json({ error: 'unavailable' }, { status: 410 });
    if (surface === 'reels_feed' && reel.reel_status !== REEL_STATUS_PUBLISHED) {
      return Response.json({ error: 'unavailable' }, { status: 410 });
    }

    // The counter is denormalized on the reel for display; the event row below
    // is what trending actually aggregates.
    await base44.asServiceRole.entities.BaddieLink.updateMany({ id: reelId }, { $inc: { reel_tap_count: 1 } });

    if (!config.analytics_enabled) {
      return Response.json({ recorded: false, analytics_disabled: true });
    }

    const viewerSession = String(body?.viewer_session || user?.id || 'anonymous').slice(0, 80);
    const key = dedupeKey(reelId, `${user?.id || 'anonymous'}:${viewerSession}`, 'play');
    const existing = await base44.asServiceRole.entities.ShortViewEvent.filter({ dedupe_key: key }, '-created_date', 1);

    if (!existing.length) {
      await base44.asServiceRole.entities.ShortViewEvent.create({
        organization_id: SHORTS_ORG_ID,
        short_id: reelId,
        short_creator_user_id: reel.created_by_id || '',
        viewer_user_id: user?.id || '',
        viewer_session: viewerSession,
        event_type: 'play',
        weight: REEL_TAP_WEIGHT,
        dedupe_key: key,
        surface,
        device_type: DEVICES.includes(String(body?.device_type || '')) ? body.device_type : undefined,
        consent_basis: 'account_terms',
      });
    }

    return Response.json({ recorded: true, surface });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}