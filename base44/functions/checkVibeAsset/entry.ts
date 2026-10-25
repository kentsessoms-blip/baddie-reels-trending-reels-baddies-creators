import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { muxAccess, getUpload, getAsset, muxThumbnailUrl, muxPlayerEmbedUrl } from '../../shared/muxVibe.ts';
import { entitlementFor } from '../../shared/premiumTrial.ts';
import { REEL_CATEGORY, REEL_SOURCE_UPLOAD, reelPlayback, reelMediaState } from '../../shared/reels.ts';

// Resolves a native vibe's Mux asset into a real, stored playback source.
//
// Called by the member's own manager while an upload processes (the Mux webhook
// also lands the same state, so processing finishes even if nobody is watching).
// Only media fields are ever written here — playback id, thumbnail, stage. The
// review state is untouched: an upload still needs the owner's submit and a
// human approval before it can reach the public feed.

const PREMIUM_MAX_DURATION_SEC = 180;
const VIP_MAX_DURATION_SEC = 300;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const reelId = String(body?.reel_id || '');
    if (!reelId) return Response.json({ error: 'missing_reel_id' }, { status: 400 });

    // Read with the service role, then re-verify ownership right here: the reel
    // is only ever returned to its own owner (or an admin doing support work).
    const rows = await base44.asServiceRole.entities.BaddieLink.filter({ id: reelId, category: REEL_CATEGORY }, '-created_date', 1);
    const reel = rows[0];
    if (!reel) return Response.json({ error: 'not_found' }, { status: 404 });
    if (reel.created_by_id !== user.id && user.role !== 'admin') {
      return Response.json({ error: 'not_found' }, { status: 404 });
    }

    const view = (record: any, extra: any = {}) => ({
      reel: record,
      media_state: reelMediaState(record),
      playback: reelPlayback(record),
      ...extra,
    });

    if (reel.reel_source !== REEL_SOURCE_UPLOAD) {
      return Response.json(view(reel, { ready: false, asset_state: 'not_upload' }));
    }

    // Already resolved: a stored public playback id is the source of truth and
    // nothing needs re-fetching. A record that claims "ready" with no playback
    // id is NOT trusted — it falls through and is re-resolved below.
    const stored = reelPlayback(reel);
    if (stored.kind === 'mux' && reel.mux_asset_state === 'ready') {
      return Response.json(view(reel, { ready: true, asset_state: 'ready', playback_id: stored.playback_id }));
    }

    const cfg = muxAccess();
    if (!cfg.configured) return Response.json({ error: 'mux_not_configured' }, { status: 500 });

    let assetId = String(reel.mux_asset_id || '');

    // Resolve the asset id from the upload if we don't have it yet.
    if (!assetId && reel.mux_upload_id) {
      const upload = await getUpload(cfg, reel.mux_upload_id);
      if (upload?.status === 'asset_created' && upload?.asset_id) {
        assetId = String(upload.asset_id);
      } else if (upload?.status === 'errored') {
        const failed = await base44.asServiceRole.entities.BaddieLink.update(reel.id, { mux_asset_state: 'error' });
        return Response.json(view(failed, { ready: false, asset_state: 'error' }));
      } else {
        return Response.json(view(reel, { ready: false, asset_state: 'uploading' }));
      }
    }

    if (!assetId) return Response.json(view(reel, { ready: false, asset_state: 'uploading' }));

    const asset = await getAsset(cfg, assetId);
    const status = String(asset?.status || 'preparing');

    if (status === 'errored') {
      const detail =
        String(asset?.errors?.messages?.[0] || asset?.errors?.type || 'provider_error').slice(0, 300);
      const failed = await base44.asServiceRole.entities.BaddieLink.update(reel.id, {
        mux_asset_id: assetId,
        mux_asset_state: 'error',
        reel_review_note: detail,
      });
      return Response.json(view(failed, { ready: false, asset_state: 'error' }));
    }

    if (status === 'ready') {
      const duration = Number(asset?.duration || 0);
      // The ceiling the upload was created with, re-derived from the owner's
      // entitlement rather than a fixed 180s, so a VIP's 5-minute upload is
      // never wrongly rejected.
      const ownerProfile = reel.profile_id
        ? (await base44.asServiceRole.entities.BaddieProfile.filter({ id: reel.profile_id }, '-created_date', 1))[0] || null
        : null;
      const entitlement = await entitlementFor(base44, { userId: reel.created_by_id || user.id, profile: ownerProfile });
      const maxDurationSec = entitlement?.plan === 'vip' ? VIP_MAX_DURATION_SEC : PREMIUM_MAX_DURATION_SEC;

      if (!Number.isFinite(duration) || duration <= 0 || duration > maxDurationSec + 0.5) {
        // Never delete the member's asset — it may be their only copy. Keep it,
        // stop it from playing, and leave the record visible to the owner and to
        // admin review so it can be diagnosed.
        const blocked = await base44.asServiceRole.entities.BaddieLink.update(reel.id, {
          mux_asset_id: assetId,
          mux_asset_state: 'error',
          enabled: false,
          reel_status: 'rejected',
          reel_review_note: `This video is longer than the ${Math.round(maxDurationSec / 60)}-minute limit for your plan.`,
        });
        return Response.json(view(blocked, { ready: false, asset_state: 'error', error: 'duration_exceeded' }));
      }

      const playbackId =
        (asset?.playback_ids || []).find((p: any) => p?.policy === 'public')?.id ||
        (asset?.playback_ids || [])[0]?.id ||
        '';

      if (!playbackId) {
        const noSource = await base44.asServiceRole.entities.BaddieLink.update(reel.id, {
          mux_asset_id: assetId,
          mux_asset_state: 'error',
          reel_review_note: 'The provider returned no playback id for this video.',
        });
        return Response.json(view(noSource, { ready: false, asset_state: 'error', error: 'no_playback_id' }));
      }

      // A member's own chosen thumbnail is preserved; otherwise the provider's
      // frame is stored so the card has a real image.
      const updated = await base44.asServiceRole.entities.BaddieLink.update(reel.id, {
        mux_asset_id: assetId,
        mux_playback_id: playbackId,
        mux_asset_state: 'ready',
        reel_thumbnail: reel.reel_thumbnail || muxThumbnailUrl(playbackId) || '',
        url: muxPlayerEmbedUrl(playbackId) || reel.url || '',
      });
      return Response.json(view(updated, { ready: true, asset_state: 'ready', playback_id: playbackId }));
    }

    // preparing
    const processing = await base44.asServiceRole.entities.BaddieLink.update(reel.id, {
      mux_asset_id: assetId,
      mux_asset_state: 'processing',
    });
    return Response.json(view(processing, { ready: false, asset_state: 'processing' }));
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}