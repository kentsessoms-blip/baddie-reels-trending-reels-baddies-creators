import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { locationTags } from '../../shared/memberLocation.ts';
import { loadShortsConfig } from '../../shared/shortsConfig.ts';
import { entitlementFor } from '../../shared/premiumTrial.ts';
import { muxAccess, createVibeUpload as muxCreateUpload } from '../../shared/muxVibe.ts';
import { REEL_CATEGORY, REEL_SOURCE_UPLOAD } from '../../shared/reels.ts';
import { createOwnedReel } from '../../shared/reelRecord.ts';

// Phase 2: a Premium member uploads a native video to Mux. Creates the Mux
// direct upload (public playback, no mp4, max 180s) and a reel record in
// "uploading" state, then returns the signed upload URL for the browser to PUT
// the file to. Premium, config and size limits are all enforced server-side.

const PREMIUM_MAX_DURATION_SEC = 180;
const VIP_MAX_DURATION_SEC = 300;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { config } = await loadShortsConfig(base44);

    if (!config.uploads_enabled) return Response.json({ error: 'uploads_disabled' }, { status: 403 });

    // Vibes-access gate — same rule as manageReels (paid Premium OR active
    // First-1000 Vibes trial). AI and the Store are NOT unlocked by the trial.
    const ownProfileRows = await base44.entities.BaddieProfile.filter({ created_by_id: user.id }, '-created_date', 1);
    const ownProfile = ownProfileRows[0] || null;
    if (!ownProfile) return Response.json({ error: 'profile_not_found' }, { status: 404 });
    const entitlement = await entitlementFor(base44, { userId: user.id, profile: ownProfile });
    if (user.role !== 'admin' && !entitlement?.vibes_access) {
      return Response.json({ error: 'premium_required', required_plan: 'premium' }, { status: 403 });
    }
    const maxDurationSec = entitlement?.plan === 'vip' ? VIP_MAX_DURATION_SEC : PREMIUM_MAX_DURATION_SEC;

    const cfg = muxAccess();
    if (!cfg.configured) return Response.json({ error: 'mux_not_configured' }, { status: 500 });

    const fileName = String(body?.file_name || 'video').trim().slice(0, 120);
    const sizeBytes = Number(body?.size_bytes || 0);
    const maxFileBytes = Math.min(200 * 1024 * 1024, Number(config.max_file_bytes) > 0 ? Number(config.max_file_bytes) : 200 * 1024 * 1024);
    if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) return Response.json({ error: 'invalid_file_size' }, { status: 400 });
    if (sizeBytes > maxFileBytes) {
      return Response.json({ error: 'file_too_large', max_file_bytes: maxFileBytes }, { status: 413 });
    }

    // Cheap daily-upload cap.
    const dayStart = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00Z').toISOString();
    const todayCount = await base44.entities.BaddieLink.count({
      created_by_id: user.id,
      category: REEL_CATEGORY,
      reel_source: REEL_SOURCE_UPLOAD,
      created_date: { $gte: dayStart },
    });
    const dailyLimit = Number(config.daily_upload_limit || 5);
    if (Number(todayCount) >= dailyLimit) {
      return Response.json({ error: 'daily_limit_reached', daily_limit: dailyLimit }, { status: 429 });
    }

    const corsOrigin = req.headers.get('origin') || req.headers.get('x-base44-app-url') || 'https://baddietap.base44.app';

    const upload = await muxCreateUpload(cfg, {
      corsOrigin,
      passthrough: `vibe:${user.id}`,
      maxDurationSec,
    });

    const created = await createOwnedReel(base44, {
      profile_id: ownProfile.id,
      ...locationTags(ownProfile),
      profile_visibility: ownProfile.visibility || (ownProfile.is_private ? 'private' : 'public'),
      profile_is_age_restricted: !!ownProfile.is_age_restricted,
      category: REEL_CATEGORY,
      label: fileName.replace(/\.[^.]+$/, '') || 'Uploaded vibe',
      reel_thumbnail: '',
      enabled: true,
      order: Number(body?.order || 0) || 0,
    }, {
      reel_source: REEL_SOURCE_UPLOAD,
      mux_upload_id: String(upload?.id || ''),
      mux_asset_state: 'uploading',
      reel_status: 'draft',
    });

    return Response.json({
      reel: created,
      upload: { id: upload?.id || '', url: upload?.url || '' },
      limits: { max_file_bytes: maxFileBytes, max_duration_seconds: maxDurationSec },
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}