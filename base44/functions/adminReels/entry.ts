import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { SHORTS_ORG_ID } from '../../shared/shortsConfig.ts';
import {
  detectReel,
  REEL_CATEGORY,
  REEL_PLATFORM_LABELS,
  REEL_STATUS_DRAFT,
  REEL_STATUS_PENDING,
  REEL_STATUS_PUBLISHED,
  REEL_STATUS_REJECTED,
} from '../../shared/reels.ts';

// Admin Reels moderation queue. Nothing is automated: a human approves or
// rejects every reel that was submitted to the public feed, and each decision
// is written to the append-only Shorts moderation log.

import { locationQuery, locationTags } from '../../shared/memberLocation.ts';
const QUEUE_LIMIT = 50;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_authenticated' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || 'list');
    const reelId = String(body?.reel_id || '');
    const reason = String(body?.reason || '').trim().slice(0, 300);

    const loadReel = async (id: string) => {
      if (!id) return null;
      const rows = await base44.asServiceRole.entities.BaddieLink.filter({ id, category: REEL_CATEGORY }, '-created_date', 1);
      return rows[0] || null;
    };

    const withCreator = async (links: any[], profiles: any[]) => {
      const byId = new Map<string, any>((profiles || []).map((p: any) => [p.id, p]));
      return (links || []).map((link: any) => {
        const profile = byId.get(link.profile_id) || null;
        return {
          id: link.id,
          title: link.label || 'Untitled reel',
          url: link.url,
          platform: link.reel_platform || detectReel(link.url)?.platform || null,
          platform_label: REEL_PLATFORM_LABELS[link.reel_platform] || 'Short video',
          embed_url: link.reel_embed_url || null,
          thumbnail: link.reel_thumbnail || null,
          status: link.reel_status || REEL_STATUS_DRAFT,
          submitted_at: link.reel_submitted_at || null,
          reviewed_at: link.reel_reviewed_at || null,
          review_note: link.reel_review_note || '',
          tap_count: Number(link.reel_tap_count || 0),
          created_date: link.created_date,
          creator: {
            ...locationTags(profile || link),
            user_id: link.created_by_id || null,
            profile_id: link.profile_id || null,
            username: profile?.username || null,
            display_name: profile?.display_name || null,
            profile_visibility: profile?.visibility || (profile?.is_private ? 'private' : 'public'),
          },
        };
      });
    };

    let location;
    try { location = locationQuery(body.location || {}); } catch (error) { return Response.json({ error: error.message }, { status: 400 }); }
    if (action === 'browse') {
      const query = { category: REEL_CATEGORY, ...location };
      const page = await base44.asServiceRole.entities.BaddieLink.filter(query, { sort: '-created_date', limit: 50, cursor: body.cursor || undefined });
      const profileIds = [...new Set(page.items.map(link => link.profile_id).filter(Boolean))];
      const profiles = profileIds.length ? await base44.asServiceRole.entities.BaddieProfile.filter({ id: { $in: profileIds } }, '-created_date', 50) : [];
      return Response.json({ items: await withCreator(page.items, profiles), next_cursor: page.has_more ? page.next_cursor : null });
    }
    if (action === 'list') {
      const [pending, published, rejected] = await Promise.all([
        base44.asServiceRole.entities.BaddieLink.filter({ category: REEL_CATEGORY, reel_status: REEL_STATUS_PENDING, ...location }, '-created_date', QUEUE_LIMIT),
        base44.asServiceRole.entities.BaddieLink.filter({ category: REEL_CATEGORY, reel_status: REEL_STATUS_PUBLISHED, ...location }, '-modified_date', QUEUE_LIMIT),
        base44.asServiceRole.entities.BaddieLink.filter({ category: REEL_CATEGORY, reel_status: REEL_STATUS_REJECTED, ...location }, '-modified_date', 30),
      ]);
      const profileIds = Array.from(
        new Set([...pending, ...published, ...rejected].map((l: any) => l.profile_id).filter(Boolean))
      );
      const profiles = profileIds.length
        ? await base44.asServiceRole.entities.BaddieProfile.filter({ id: { $in: profileIds } }, '-created_date', 200)
        : [];
      return Response.json({
        pending: await withCreator(pending, profiles),
        published: await withCreator(published, profiles),
        rejected: await withCreator(rejected, profiles),
      });
    }

    if (action === 'approve' || action === 'reject' || action === 'remove') {
      const reel = await loadReel(reelId);
      if (!reel) return Response.json({ error: 'not_found' }, { status: 404 });

      const priorState = reel.reel_status || REEL_STATUS_DRAFT;
      let nextState = REEL_STATUS_PUBLISHED;
      let logAction = 'reel_approve';

      if (action === 'reject') {
        nextState = REEL_STATUS_REJECTED;
        logAction = 'reel_reject';
      } else if (action === 'remove') {
        nextState = REEL_STATUS_DRAFT;
        logAction = 'reel_remove';
      } else if (!detectReel(reel.url)) {
        return Response.json({ error: 'unsupported_reel_link' }, { status: 400 });
      }

      const updated = await base44.asServiceRole.entities.BaddieLink.updateMany(
        { id: reelId },
        {
          $set: {
            reel_status: nextState,
            reel_reviewed_by: user.id,
            reel_reviewed_at: new Date().toISOString(),
            reel_review_note: reason,
          },
        }
      );

      await base44.asServiceRole.entities.ShortModerationLog.create({
        organization_id: SHORTS_ORG_ID,
        short_id: reelId,
        target_user_id: reel.created_by_id || '',
        actor_user_id: user.id,
        action: logAction,
        reason,
        prior_state: priorState,
        new_state: nextState,
      });

      return Response.json({ ok: true, status: nextState, updated });
    }

    return Response.json({ error: 'unknown_action' }, { status: 400 });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}