import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { muxAccess, getUpload, getAsset, deleteAsset, muxThumbnailUrl, muxPlayerEmbedUrl } from '../../shared/muxVibe.ts';
import { REEL_CATEGORY, REEL_SOURCE_UPLOAD } from '../../shared/reels.ts';

// Polls a native vibe's Mux asset. Once the asset is "ready" the reel is flipped
// to "ready", the public playback id + thumbnail are stored, and the card can
// render. Called by the member's own manager while an upload processes.

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const reelId = String(body?.reel_id || '');
    if (!reelId) return Response.json({ error: 'missing_reel_id' }, { status: 400 });

    const rows = await base44.entities.BaddieLink.filter({ id: reelId, category: REEL_CATEGORY }, '-created_date', 1);
    const reel = rows[0];
    if (!reel) return Response.json({ error: 'not_found' }, { status: 404 });
    if (reel.created_by_id !== user.id && user.role !== 'admin') {
      return Response.json({ error: 'not_found' }, { status: 404 });
    }
    if (reel.reel_source !== REEL_SOURCE_UPLOAD) {
      return Response.json({ reel, ready: false, asset_state: 'not_upload' });
    }
    if (reel.mux_asset_state === 'ready') {
      return Response.json({ reel, ready: true, asset_state: 'ready', playback_id: reel.mux_playback_id || null });
    }

    const cfg = muxAccess();
    if (!cfg.configured) return Response.json({ error: 'mux_not_configured' }, { status: 500 });

    let assetId = reel.mux_asset_id || '';

    // Resolve the asset id from the upload if we don't have it yet.
    if (!assetId && reel.mux_upload_id) {
      const upload = await getUpload(cfg, reel.mux_upload_id);
      if (upload?.status === 'asset_created' && upload?.asset_id) {
        assetId = String(upload.asset_id);
      } else if (upload?.status === 'errored') {
        await base44.entities.BaddieLink.update(reel.id, { mux_asset_state: 'error' });
        return Response.json({ reel, ready: false, asset_state: 'error' });
      } else {
        return Response.json({ reel, ready: false, asset_state: 'uploading' });
      }
    }

    if (!assetId) return Response.json({ reel, ready: false, asset_state: 'uploading' });

    const asset = await getAsset(cfg, assetId);
    const status = String(asset?.status || 'preparing');

    if (status === 'errored') {
      await base44.entities.BaddieLink.update(reel.id, { mux_asset_id: assetId, mux_asset_state: 'error' });
      return Response.json({ reel, ready: false, asset_state: 'error' });
    }

    if (status === 'ready') {
      if (!Number.isFinite(Number(asset.duration)) || Number(asset.duration) <= 0 || Number(asset.duration) > 180.5) {
        await deleteAsset(cfg, assetId);
        const rejected = await base44.entities.BaddieLink.update(reel.id, {
          mux_asset_id: assetId, mux_asset_state: 'error', enabled: false,
          reel_status: 'rejected', reel_review_note: 'Video must be no longer than 3 minutes.',
        });
        return Response.json({ reel: rejected, ready: false, asset_state: 'error', error: 'duration_exceeded' });
      }
      const playbackId =
        (asset?.playback_ids || []).find((p: any) => p?.policy === 'public')?.id ||
        (asset?.playback_ids || [])[0]?.id ||
        '';
      const thumb = muxThumbnailUrl(playbackId);
      const playerUrl = muxPlayerEmbedUrl(playbackId);
      const updated = await base44.entities.BaddieLink.update(reel.id, {
        mux_asset_id: assetId,
        mux_playback_id: playbackId,
        mux_asset_state: 'ready',
        reel_thumbnail: thumb || '',
        url: playerUrl || '',
      });
      return Response.json({ reel: updated, ready: true, asset_state: 'ready', playback_id: playbackId });
    }

    // preparing
    await base44.entities.BaddieLink.update(reel.id, { mux_asset_id: assetId, mux_asset_state: 'processing' });
    return Response.json({ reel, ready: false, asset_state: 'processing' });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}