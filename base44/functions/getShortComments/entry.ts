import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig } from '../../shared/shortsConfig.ts';
import { getShortsEntitlement } from '../../shared/shortsAccess.ts';
import { clampPageSize } from '../../shared/shortsRanking.ts';

// Paginated, authorization-checked comment reads.
// Comments are never readable on content the viewer may not see, and a creator
// turning comments OFF is enforced here, not in the UI.

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const shortId = String(body?.short_id || '');
    if (!shortId) return Response.json({ error: 'missing_short_id' }, { status: 400 });

    const { config } = await loadShortsConfig(base44);
    const entitlement = await getShortsEntitlement(base44, user, config);
    if (!entitlement.allowed) return Response.json({ restricted: true, reason: entitlement.reason }, { status: 403 });

    const short = (await base44.asServiceRole.entities.BaddieShort.filter({ id: shortId }, '-created_date', 1))[0];
    if (!short) return Response.json({ error: 'not_found' }, { status: 404 });

    const isOwner = short.creator_user_id === user.id;
    const isAdmin = user.role === 'admin';
    const publiclyPlayable = short.status === 'published' && short.visibility === 'public' && short.moderation_cleared;
    if (!publiclyPlayable && !isOwner && !isAdmin) {
      return Response.json({ error: 'unavailable' }, { status: 403 });
    }
    if (short.comments_enabled === false) {
      return Response.json({ items: [], comments_enabled: false, has_more: false, next_cursor: null });
    }

    const page = await base44.asServiceRole.entities.ShortComment.filter(
      { short_id: shortId, status: 'visible' },
      { sort: '-created_date', limit: clampPageSize(body?.limit || 20), cursor: body?.cursor || undefined }
    );

    const items = (page?.items || []).map((c: any) => ({
      id: c.id,
      body: c.body,
      created_date: c.created_date,
      author: { user_id: c.author_user_id, username: c.author_username, display_name: c.author_display_name },
      can_delete: c.author_user_id === user.id || isOwner || isAdmin,
    }));

    return Response.json({
      items,
      comments_enabled: true,
      can_comment: entitlement.canComment,
      has_more: !!page?.has_more,
      next_cursor: page?.next_cursor || null,
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}