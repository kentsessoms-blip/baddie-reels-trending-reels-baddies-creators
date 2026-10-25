import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { waitUntil } from 'base44:runtime';
import { verifyWebhookSignature, muxConfig, ESTIMATED_ENCODE_CENTS_PER_MINUTE } from '../../shared/muxClient.ts';
import { muxThumbnailUrl, muxPlayerEmbedUrl } from '../../shared/muxVibe.ts';
import { loadShortsConfig, SHORTS_ORG_ID } from '../../shared/shortsConfig.ts';
import { recordProviderSpendCents } from '../../shared/shortsQuota.ts';
import { REEL_CATEGORY, REEL_SOURCE_UPLOAD } from '../../shared/reels.ts';

// Mux webhook receiver — Baddie Shorts and native BaddieVibes uploads.
// - Authenticity is verified against the RAW request body signature; the endpoint
//   is otherwise public, so nothing is trusted before that check.
// - Replays are absorbed by the WebhookEvent dedupe table plus a per-short
//   provider-event timestamp guard (out-of-order events never move state back).
// - Internal failures return 500 so Mux retries (bounded retries live with Mux);
//   duplicate deliveries return 200 immediately.
//
// Shorts: a processed asset lands in `pending_review` — never public here.
// Vibes: only the media/processing fields are written (playback id, thumbnail,
// stage). The review state is deliberately untouched, so an upload still needs
// the owner to submit it and a human to approve it before it can be published.

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const rawBody = await req.text();
    const cfg = muxConfig();

    if (!cfg.webhookConfigured) {
      return Response.json({ error: 'mux_webhook_not_configured', missing_secrets: cfg.missing }, { status: 503 });
    }

    const signature = req.headers.get('mux-signature');
    const valid = await verifyWebhookSignature(rawBody, signature, cfg.webhookSecret);
    if (!valid) return Response.json({ error: 'invalid_signature' }, { status: 401 });

    let event: any = null;
    try {
      event = JSON.parse(rawBody);
    } catch {
      return Response.json({ error: 'invalid_payload' }, { status: 400 });
    }

    const eventId = String(event?.id || '');
    const eventType = String(event?.type || '');
    if (!eventId || !eventType) return Response.json({ error: 'invalid_event' }, { status: 400 });

    // Idempotency / replay handling.
    const existing = await base44.asServiceRole.entities.WebhookEvent.filter({ event_id: eventId }, '-created_date', 1);
    if (existing.length) {
      return Response.json({ received: true, duplicate: true, status: existing[0].status });
    }
    const logRow = await base44.asServiceRole.entities.WebhookEvent.create({
      event_id: eventId,
      event_type: eventType,
      status: 'processing',
      processed_at: new Date().toISOString(),
    });

    const data = event?.data || {};
    const passthrough = String(data?.passthrough || data?.new_asset_settings?.passthrough || '');
    const assetId = String(data?.asset_id || data?.id || '');
    // On upload events `data.id` is the upload id; on asset events it is the asset.
    const isUploadEvent = eventType.startsWith('video.upload.');
    const uploadEventId = isUploadEvent ? String(data?.id || '') : '';

    // Resolve the short either by passthrough (short id) or by asset id.
    let short: any = null;
    if (passthrough) {
      const rows = await base44.asServiceRole.entities.BaddieShort.filter({ id: passthrough }, '-created_date', 1);
      short = rows[0] || null;
    }
    if (!short && assetId) {
      const rows = await base44.asServiceRole.entities.BaddieShort.filter({ mux_asset_id: assetId }, '-created_date', 1);
      short = rows[0] || null;
    }

    // A native BaddieVibes upload is matched by the Mux ids we stored ourselves —
    // createVibeUpload saves mux_upload_id, so processing completes here even if
    // the member never reopens the panel that polls checkVibeAsset.
    let reel: any = null;
    if (!short) {
      const lookups: any[] = [];
      if (assetId) lookups.push({ mux_asset_id: assetId });
      if (uploadEventId) lookups.push({ mux_upload_id: uploadEventId });
      // An asset carries the upload it came from, so a `video.asset.ready` event
      // alone resolves the reel even if the earlier upload event never arrived.
      if (!uploadEventId && data?.upload_id) lookups.push({ mux_upload_id: String(data.upload_id) });
      for (const lookup of lookups) {
        const rows = await base44.asServiceRole.entities.BaddieLink.filter(
          { ...lookup, category: REEL_CATEGORY, reel_source: REEL_SOURCE_UPLOAD },
          '-created_date',
          1
        );
        if (rows[0]) {
          reel = rows[0];
          break;
        }
      }
    }

    if (!short && !reel) {
      await base44.asServiceRole.entities.WebhookEvent.update(logRow.id, {
        status: 'processed',
        detail: 'no_matching_short_or_vibe',
      });
      return Response.json({ received: true, matched: false });
    }

    if (reel) {
      const patch: any = {};
      if (eventType === 'video.upload.asset_created') {
        patch.mux_asset_id = String(data.asset_id || reel.mux_asset_id || '');
        // Never move a settled record back to "processing".
        if (reel.mux_asset_state !== 'ready') patch.mux_asset_state = 'processing';
      } else if (eventType === 'video.asset.created') {
        patch.mux_asset_id = String(data.id || reel.mux_asset_id || '');
        if (reel.mux_asset_state !== 'ready') patch.mux_asset_state = 'processing';
      } else if (eventType === 'video.asset.ready') {
        const playbackIds = Array.isArray(data.playback_ids) ? data.playback_ids : [];
        const playback =
          playbackIds.find((p: any) => p?.policy === 'public') || playbackIds[0] || null;
        patch.mux_asset_id = String(data.id || reel.mux_asset_id || '');
        if (playback?.id) {
          patch.mux_playback_id = String(playback.id);
          patch.mux_asset_state = 'ready';
          if (!reel.reel_thumbnail) patch.reel_thumbnail = muxThumbnailUrl(playback.id) || '';
          patch.url = muxPlayerEmbedUrl(playback.id) || reel.url || '';
        } else {
          patch.mux_asset_state = 'error';
          patch.reel_review_note = 'The provider returned no playback id for this video.';
        }
      } else if (eventType === 'video.asset.errored' || eventType === 'video.upload.errored') {
        patch.mux_asset_state = 'error';
        patch.reel_review_note = String(
          data?.errors?.[0]?.message || data?.error?.message || 'provider_error'
        ).slice(0, 300);
      } else {
        await base44.asServiceRole.entities.WebhookEvent.update(logRow.id, {
          status: 'processed',
          detail: `ignored_event_type:${eventType}`,
        });
        return Response.json({ received: true, ignored: true });
      }

      // Media fields only: reel_status, reel_submitted_at and the review fields
      // are never written here, so manual review stays the gate.
      await base44.asServiceRole.entities.BaddieLink.update(reel.id, patch);
      await base44.asServiceRole.entities.WebhookEvent.update(logRow.id, { status: 'processed' });
      return Response.json({
        received: true,
        vibe_id: reel.id,
        mux_asset_state: patch.mux_asset_state || reel.mux_asset_state,
      });
    }

    // ── Baddie Shorts (unchanged behaviour) ──────────────────────────────────
    // Out-of-order protection: ignore events older than the last applied one.
    const eventAt = Number(event?.created_at || 0);
    if (eventAt && Number(short.last_provider_event_at || 0) > eventAt) {
      await base44.asServiceRole.entities.WebhookEvent.update(logRow.id, {
        status: 'processed',
        detail: 'stale_event_ignored',
      });
      return Response.json({ received: true, stale: true });
    }

    const { config } = await loadShortsConfig(base44);
    const patch: any = {};
    if (eventAt) patch.last_provider_event_at = eventAt;

    if (eventType === 'video.upload.asset_created') {
      patch.mux_asset_id = data.asset_id || short.mux_asset_id || null;
      if (short.status === 'uploading') patch.status = 'processing';
    } else if (eventType === 'video.asset.created') {
      patch.mux_asset_id = data.id || short.mux_asset_id || null;
      patch.mux_asset_status = data.status || 'preparing';
      if (!['failed', 'removed', 'pending_review', 'published'].includes(short.status)) patch.status = 'processing';
    } else if (eventType === 'video.asset.ready') {
      const duration = Number(data.duration || 0);
      const playbackIds = Array.isArray(data.playback_ids) ? data.playback_ids : [];
      const signed = playbackIds.find((p: any) => p.policy === 'signed') || playbackIds[0] || null;
      const tracks = Array.isArray(data.tracks) ? data.tracks : [];
      const captionTrack = tracks.find((t: any) => t.type === 'text' && t.text_type === 'subtitles');

      patch.mux_asset_id = data.id || short.mux_asset_id || null;
      patch.mux_asset_status = data.status || 'ready';
      patch.duration = duration;
      patch.mux_playback_id = signed?.id || null;
      patch.mux_playback_policy = signed?.policy || 'signed';
      patch.thumbnail_url = signed?.id ? `https://image.mux.com/${signed.id}/thumbnail.png` : null;
      if (captionTrack?.id && signed?.id) {
        patch.captions_url = `https://stream.mux.com/${signed.id}/text/${captionTrack.id}.vtt`;
      }

      // Provider-side re-validation: duration limits are enforced on real metadata.
      const minDuration = Number(config.min_duration_seconds);
      const maxDuration = Number(config.max_duration_seconds);
      if (!duration || duration < minDuration || duration > maxDuration) {
        patch.status = 'failed';
        patch.failure_reason = `duration_out_of_range:${duration}`;
      } else if (!signed?.id) {
        patch.status = 'failed';
        patch.failure_reason = 'no_signed_playback_id';
      } else {
        // Never auto-public. Manual review is the initial release gate.
        patch.status = 'pending_review';
        patch.failure_reason = null;
        patch.approved_at = null;
        patch.approved_by = null;
        patch.moderation_cleared = false;
      }

      const cents = (duration / 60) * ESTIMATED_ENCODE_CENTS_PER_MINUTE;
      waitUntil(recordProviderSpendCents(base44, null, Math.ceil(cents)));
    } else if (eventType === 'video.asset.errored' || eventType === 'video.upload.errored') {
      patch.status = 'failed';
      patch.mux_asset_status = 'errored';
      patch.failure_reason = String(data?.errors?.[0]?.message || data?.error?.message || 'provider_error').slice(0, 300);
    } else {
      await base44.asServiceRole.entities.WebhookEvent.update(logRow.id, {
        status: 'processed',
        detail: `ignored_event_type:${eventType}`,
      });
      return Response.json({ received: true, ignored: true });
    }

    await base44.asServiceRole.entities.BaddieShort.update(short.id, patch);
    await base44.asServiceRole.entities.WebhookEvent.update(logRow.id, { status: 'processed' });

    return Response.json({ received: true, short_id: short.id, status: patch.status || short.status });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}