import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { muxAccess, deleteAsset } from '../../shared/muxVibe.ts';
import { REEL_CATEGORY } from '../../shared/reels.ts';

// Removes a native vibe: deletes the Mux asset (best-effort) and the reel
// record. Owner or admin only — ownership is re-verified here, not trusted to
// the client. Works for embed reels too (no Mux call, just deletes the record).

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const reelId = String(body?.reel_id || '');
    if (!reelId) return Response.json({ error: 'missing_reel_id' }, { status: 400 });

    // Read with the service role, then re-verify ownership right here — the
    // record is only ever removed for its own owner or an admin.
    const rows = await base44.asServiceRole.entities.BaddieLink.filter({ id: reelId, category: REEL_CATEGORY }, '-created_date', 1);
    const reel = rows[0];
    if (!reel) return Response.json({ error: 'not_found' }, { status: 404 });
    if (reel.created_by_id !== user.id && user.role !== 'admin') {
      return Response.json({ error: 'not_found' }, { status: 404 });
    }

    if (reel.mux_asset_id) {
      const cfg = muxAccess();
      if (cfg.configured) {
        try { await deleteAsset(cfg, reel.mux_asset_id); } catch { /* best-effort */ }
      }
    }

    await base44.entities.BaddieLink.delete(reel.id);
    return Response.json({ removed: true });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}