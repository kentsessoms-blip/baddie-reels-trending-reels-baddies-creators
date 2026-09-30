import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig } from '../../shared/shortsConfig.ts';
import { getShortsEntitlement } from '../../shared/shortsAccess.ts';
import { checkPlaybackQuota, bumpUsage } from '../../shared/shortsQuota.ts';
import { muxConfig, issuePlaybackToken, signedPlaybackUrls } from '../../shared/muxClient.ts';

// The ONLY place playback credentials are minted.
// A Mux playback ID is not access control: this function re-authorizes every
// request, returns short-lived signed URLs, and refuses removed, private,
// unapproved or ineligible media with a safe state instead of a token.

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const shortId = String(body?.short_id || '');
    const shortCode = String(body?.short_code || '').trim().toUpperCase();

    const { config } = await loadShortsConfig(base44);
    const entitlement = await getShortsEntitlement(base44, user, config);
    if (!entitlement.allowed) return Response.json({ state: 'restricted', reason: entitlement.reason }, { status: 403 });

    const rows = shortId
      ? await base44.asServiceRole.entities.BaddieShort.filter({ id: shortId }, '-created_date', 1)
      : await base44.asServiceRole.entities.BaddieShort.filter({ short_code: shortCode }, '-created_date', 1);
    const short = rows[0];
    if (!short) return Response.json({ state: 'not_found' }, { status: 404 });

    const isOwner = short.creator_user_id === user.id;
    const isAdmin = user.role === 'admin';

    if (short.status === 'removed') {
      return Response.json({ state: 'removed', message: 'This Short is no longer available.' }, { status: 410 });
    }
    if (!isOwner && !isAdmin) {
      if (short.status === 'failed') return Response.json({ state: 'unavailable', message: 'This Short is not available.' }, { status: 410 });
      if (short.status === 'uploading' || short.status === 'processing') {
        return Response.json({ state: 'processing', message: 'This Short is still processing.' }, { status: 409 });
      }
      if (short.status === 'pending_review') {
        return Response.json({ state: 'pending_review', message: 'This Short has not finished review yet.' }, { status: 409 });
      }
      if (short.status !== 'published' || short.visibility !== 'public' || !short.moderation_cleared) {
        return Response.json({ state: 'unavailable', message: 'This Short is not public.' }, { status: 403 });
      }
    }

    if (short.status !== 'published' || !short.mux_playback_id) {
      return Response.json({
        state: short.status === 'failed' ? 'failed' : 'processing',
        message: short.failure_reason || 'No playable asset yet.',
      }, { status: 409 });
    }

    const cfg = muxConfig();
    if (!cfg.playbackConfigured) {
      return Response.json({ state: 'provider_not_configured', missing_secrets: cfg.missing }, { status: 503 });
    }

    const quota = await checkPlaybackQuota(base44, user.id, config);
    if (!quota.ok) return Response.json({ state: 'playback_limit_reached' }, { status: 429 });

    const token = await issuePlaybackToken(cfg, short.mux_playback_id, 900);
    if (!token) return Response.json({ state: 'provider_not_configured', missing_secrets: cfg.missing }, { status: 503 });

    await bumpUsage(base44, user.id, { playback_sessions: 1 });

    const urls = signedPlaybackUrls(short.mux_playback_id, token, 900);
    return Response.json({
      state: 'playable',
      duration: Number(short.duration || 0),
      aspect_ratio: short.aspect_ratio || '9:16',
      captions_url: short.captions_url || null,
      playback: urls,
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}