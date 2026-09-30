import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig, SHORTS_ORG_ID } from '../../shared/shortsConfig.ts';
import { getShortsEntitlement } from '../../shared/shortsAccess.ts';
import { checkUploadQuota, bumpUsage, getUsageRow } from '../../shared/shortsQuota.ts';
import { muxConfig, createDirectUpload } from '../../shared/muxClient.ts';
import { reserveShortCode } from '../../shared/shortsView.ts';

// Exact approved origins allowed to upload directly to Mux.
const ALLOWED_ORIGINS = [
  'https://baddielink.me',
  'https://www.baddielink.me',
  'https://baddietap.base44.app',
];

const COORDINATE_PATTERN = /^\s*-?\d{1,3}\.\d{2,}\s*,\s*-?\d{1,3}\.\d{2,}\s*$/;
const MAX_LOCATION_LABEL = 120;

function sanitizeHashtags(input: any, max: number): string[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of input) {
    const tag = String(raw || '').replace(/^#+/, '').replace(/[^A-Za-z0-9_]/g, '').toLowerCase().slice(0, 40);
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    out.push(tag);
    if (out.length >= max) break;
  }
  return out;
}

function cleanText(value: any, maxLength: number): string {
  return String(value ?? '').trim().slice(0, maxLength);
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { config, record_id } = await loadShortsConfig(base44);
    const entitlement = await getShortsEntitlement(base44, user, config);

    if (!entitlement.allowed) return Response.json({ error: entitlement.reason }, { status: 403 });
    if (!entitlement.canUpload) {
      return Response.json({ error: 'uploads_disabled_for_account', restrictions: entitlement.restrictions }, { status: 403 });
    }

    const cfg = muxConfig();
    if (!cfg.apiConfigured) {
      return Response.json(
        { error: 'mux_not_configured', missing_secrets: cfg.missing, setup_required: true },
        { status: 503 }
      );
    }

    // ---- Server-side metadata validation (client validation is never trusted).
    const caption = cleanText(body?.caption, Number(config.max_caption_length));
    const hashtags = sanitizeHashtags(body?.hashtags, Number(config.max_hashtags));
    const taggedUsernames = (Array.isArray(body?.tagged_usernames) ? body.tagged_usernames : [])
      .map((u: any) => String(u || '').replace(/^@/, '').trim().toLowerCase())
      .filter((u: string) => /^[a-z0-9_.]{3,30}$/.test(u))
      .slice(0, Number(config.max_tagged_users));

    const locationLabel = cleanText(body?.location_label, MAX_LOCATION_LABEL);
    if (locationLabel && COORDINATE_PATTERN.test(locationLabel)) {
      return Response.json({ error: 'location_must_be_label_only' }, { status: 400 });
    }

    const declaredBytes = Number(body?.declared_bytes || 0);
    const declaredDuration = Number(body?.declared_duration_seconds || 0);
    if (!Number.isFinite(declaredBytes) || declaredBytes <= 0) {
      return Response.json({ error: 'missing_file_size' }, { status: 400 });
    }
    if (declaredBytes > Number(config.max_file_bytes)) {
      return Response.json({ error: 'file_too_large', max_file_bytes: Number(config.max_file_bytes) }, { status: 400 });
    }
    if (!Number.isFinite(declaredDuration) || declaredDuration < Number(config.min_duration_seconds) || declaredDuration > Number(config.max_duration_seconds)) {
      return Response.json(
        {
          error: 'duration_out_of_range',
          min_duration_seconds: Number(config.min_duration_seconds),
          max_duration_seconds: Number(config.max_duration_seconds),
        },
        { status: 400 }
      );
    }

    const quota = await checkUploadQuota(base44, user.id, declaredBytes, config);
    if (!quota.ok) return Response.json({ error: quota.error, usage: quota.usage || null }, { status: 429 });

    // ---- Origin must be one of the exact approved origins.
    const requestOrigin = req.headers.get('origin') || '';
    const corsOrigin = ALLOWED_ORIGINS.includes(requestOrigin) ? requestOrigin : ALLOWED_ORIGINS[0];

    const profile = (await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: user.id }, '-created_date', 1))[0] || null;
    const shortCode = await reserveShortCode(base44);

    const short = await base44.asServiceRole.entities.BaddieShort.create({
      organization_id: SHORTS_ORG_ID,
      short_code: shortCode,
      creator_user_id: user.id,
      creator_username: profile?.username || null,
      creator_display_name: profile?.display_name || null,
      profile_id: profile?.id || null,
      caption,
      hashtags,
      tagged_usernames: taggedUsernames,
      tagged_user_ids: [],
      location_label: locationLabel || null,
      college_id: cleanText(body?.college_id, 80) || null,
      college_name: cleanText(body?.college_name, 120) || null,
      college_affiliation_verified: false,
      cover_url: cleanText(body?.cover_url, 500) || null,
      aspect_ratio: ['9:16', '1:1', '16:9'].includes(body?.aspect_ratio) ? body.aspect_ratio : '9:16',
      file_bytes: declaredBytes,
      duration: declaredDuration,
      visibility: body?.visibility === 'public' ? 'public' : 'private',
      status: 'uploading',
      moderation_cleared: false,
      comments_enabled: body?.comments_enabled !== false,
      allow_duet: body?.allow_duet !== false,
      allow_stitch: body?.allow_stitch !== false,
      allow_collab: body?.allow_collab === true,
      source: body?.source === 'camera' ? 'camera' : 'upload',
      creation_type: 'original',
      mux_playback_policy: 'signed',
    });

    let upload: any;
    try {
      upload = await createDirectUpload(cfg, { origin: corsOrigin, shortId: short.id });
    } catch (error: any) {
      await base44.asServiceRole.entities.BaddieShort.update(short.id, {
        status: 'failed',
        failure_reason: `upload_creation_failed: ${error.message}`,
      });
      return Response.json({ error: 'provider_upload_failed', detail: error.message }, { status: 502 });
    }

    await base44.asServiceRole.entities.BaddieShort.update(short.id, { mux_upload_id: upload.id });
    await bumpUsage(base44, user.id, { uploads: 1, bytes_uploaded: declaredBytes });
    const usage = await getUsageRow(base44, user.id);

    return Response.json({
      short_id: short.id,
      short_code: shortCode,
      status: 'uploading',
      upload: { url: upload.url, id: upload.id, timeout_seconds: upload.timeout },
      config_record_id: record_id,
      quota: { uploads_today: Number(usage?.uploads || 0), daily_upload_limit: Number(config.daily_upload_limit) },
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}