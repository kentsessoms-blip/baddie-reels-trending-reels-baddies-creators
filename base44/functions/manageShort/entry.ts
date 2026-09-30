import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig } from '../../shared/shortsConfig.ts';
import { getShortsEntitlement } from '../../shared/shortsAccess.ts';
import { toOwnerShort } from '../../shared/shortsView.ts';

// Creator-side management of their own Short.
// A creator can edit presentation, turn comments off, take a Short private or
// delete it — they can never publish, approve or restore their own content.

const COORDINATE_PATTERN = /^\s*-?\d{1,3}\.\d{2,}\s*,\s*-?\d{1,3}\.\d{2,}\s*$/;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || '');
    const shortId = String(body?.short_id || '');
    if (!shortId) return Response.json({ error: 'missing_short_id' }, { status: 400 });

    const { config } = await loadShortsConfig(base44);
    const entitlement = await getShortsEntitlement(base44, user, config);
    if (!entitlement.allowed) return Response.json({ error: entitlement.reason }, { status: 403 });

    const short = (await base44.asServiceRole.entities.BaddieShort.filter({ id: shortId }, '-created_date', 1))[0];
    if (!short) return Response.json({ error: 'not_found' }, { status: 404 });
    if (short.creator_user_id !== user.id && user.role !== 'admin') {
      return Response.json({ error: 'forbidden' }, { status: 403 });
    }

    if (action === 'delete_own') {
      if (short.status === 'removed') return Response.json({ deleted: true, status: 'removed' });
      await base44.asServiceRole.entities.BaddieShort.update(shortId, {
        status: 'removed',
        removal_reason: user.role === 'admin' ? 'admin_deleted' : 'creator_deleted',
        removed_by: user.id,
        removed_at: new Date().toISOString(),
      });
      // Playback access is revoked immediately: the playback endpoint refuses
      // any Short whose status is `removed`, so shares stop working.
      return Response.json({ deleted: true, status: 'removed' });
    }

    if (action !== 'update_own') return Response.json({ error: 'invalid_action' }, { status: 400 });

    const patch: any = {};

    if (body?.caption !== undefined) {
      patch.caption = String(body.caption || '').trim().slice(0, Number(config.max_caption_length));
    }
    if (body?.hashtags !== undefined) {
      const tags = (Array.isArray(body.hashtags) ? body.hashtags : [])
        .map((t: any) => String(t || '').replace(/^#+/, '').replace(/[^A-Za-z0-9_]/g, '').toLowerCase().slice(0, 40))
        .filter(Boolean)
        .slice(0, Number(config.max_hashtags));
      patch.hashtags = Array.from(new Set(tags));
    }
    if (body?.comments_enabled !== undefined) patch.comments_enabled = body.comments_enabled !== false;
    if (body?.allow_duet !== undefined) patch.allow_duet = body.allow_duet !== false;
    if (body?.allow_stitch !== undefined) patch.allow_stitch = body.allow_stitch !== false;
    if (body?.allow_collab !== undefined) patch.allow_collab = body.allow_collab === true;

    if (body?.location_label !== undefined) {
      const label = String(body.location_label || '').trim().slice(0, 120);
      if (label && COORDINATE_PATTERN.test(label)) {
        return Response.json({ error: 'location_must_be_label_only' }, { status: 400 });
      }
      patch.location_label = label || null;
    }

    if (body?.visibility !== undefined) {
      const requested = body.visibility === 'public' ? 'public' : 'private';
      if (requested === 'public' && !(short.status === 'published' && short.moderation_cleared)) {
        return Response.json({ error: 'not_approved_for_public' }, { status: 403 });
      }
      patch.visibility = requested;
    }

    if (!Object.keys(patch).length) return Response.json({ error: 'nothing_to_update' }, { status: 400 });

    const updated = await base44.asServiceRole.entities.BaddieShort.update(shortId, patch);
    return Response.json({ updated: true, short: toOwnerShort({ ...short, ...patch, ...(updated || {}) }) });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}