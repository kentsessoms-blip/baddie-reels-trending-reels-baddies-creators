import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig, SHORTS_ORG_ID } from '../../shared/shortsConfig.ts';
import { getShortsEntitlement } from '../../shared/shortsAccess.ts';

// Comment creation and deletion — authorized server-side.
// Comments OFF is enforced here, comment bans are enforced here, and deletion is
// limited to the author, the Short owner, or an admin.

const MAX_COMMENT_LENGTH = 1000;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || '');
    const { config } = await loadShortsConfig(base44);
    const entitlement = await getShortsEntitlement(base44, user, config);
    if (!entitlement.allowed) return Response.json({ error: entitlement.reason }, { status: 403 });

    if (action === 'delete') {
      const commentId = String(body?.comment_id || '');
      if (!commentId) return Response.json({ error: 'missing_comment_id' }, { status: 400 });
      const comment = (await base44.asServiceRole.entities.ShortComment.filter({ id: commentId }, '-created_date', 1))[0];
      if (!comment) return Response.json({ error: 'not_found' }, { status: 404 });

      const isAuthor = comment.author_user_id === user.id;
      const isShortOwner = comment.short_creator_user_id === user.id;
      const isAdmin = user.role === 'admin';
      if (!isAuthor && !isShortOwner && !isAdmin) {
        return Response.json({ error: 'forbidden' }, { status: 403 });
      }
      if (comment.status === 'visible') {
        await base44.asServiceRole.entities.ShortComment.update(commentId, {
          status: 'removed',
          removed_by: user.id,
          removed_at: new Date().toISOString(),
        });
        await base44.asServiceRole.entities.BaddieShort.updateMany(
          { id: comment.short_id },
          { $inc: { comment_count: -1 } }
        );
      }
      return Response.json({ deleted: true, comment_id: commentId });
    }

    if (action !== 'create') return Response.json({ error: 'invalid_action' }, { status: 400 });
    if (!entitlement.canComment) {
      return Response.json({ error: 'commenting_disabled_for_account', restrictions: entitlement.restrictions }, { status: 403 });
    }

    const shortId = String(body?.short_id || '');
    const text = String(body?.body || '').replace(/[\u0000-\u001F\u007F]/g, '').trim();
    if (!shortId || !text) return Response.json({ error: 'missing_comment_body' }, { status: 400 });
    if (text.length > MAX_COMMENT_LENGTH) {
      return Response.json({ error: 'comment_too_long', max_length: MAX_COMMENT_LENGTH }, { status: 400 });
    }

    const short = (await base44.asServiceRole.entities.BaddieShort.filter({ id: shortId }, '-created_date', 1))[0];
    if (!short) return Response.json({ error: 'not_found' }, { status: 404 });
    if (short.status === 'removed' || short.status === 'failed') return Response.json({ error: 'unavailable' }, { status: 410 });
    if (short.comments_enabled === false) return Response.json({ error: 'comments_off' }, { status: 403 });

    const publiclyPlayable = short.status === 'published' && short.visibility === 'public' && short.moderation_cleared;
    if (!publiclyPlayable && short.creator_user_id !== user.id && user.role !== 'admin') {
      return Response.json({ error: 'unavailable' }, { status: 403 });
    }

    // Bound duplicate/spam bursts: same author + same body within 60s is rejected.
    const recent = await base44.asServiceRole.entities.ShortComment.filter(
      { short_id: shortId, author_user_id: user.id },
      '-created_date',
      1
    );
    if (recent[0] && recent[0].body === text && Date.now() - new Date(recent[0].created_date).getTime() < 60000) {
      return Response.json({ error: 'duplicate_comment' }, { status: 429 });
    }

    const profile = (await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: user.id }, '-created_date', 1))[0] || null;

    const comment = await base44.asServiceRole.entities.ShortComment.create({
      organization_id: SHORTS_ORG_ID,
      short_id: shortId,
      short_creator_user_id: short.creator_user_id,
      author_user_id: user.id,
      author_username: profile?.username || null,
      author_display_name: profile?.display_name || null,
      body: text,
      status: 'visible',
    });

    await base44.asServiceRole.entities.BaddieShort.updateMany({ id: shortId }, { $inc: { comment_count: 1 } });
    await base44.asServiceRole.entities.ShortViewEvent.create({
      organization_id: SHORTS_ORG_ID,
      short_id: shortId,
      short_creator_user_id: short.creator_user_id,
      viewer_user_id: user.id,
      viewer_session: user.id,
      event_type: 'comment',
      weight: 4,
      dedupe_key: `${shortId}:${user.id}:comment:${comment.id}`,
      surface: ['for_you', 'following', 'trending', 'profile', 'detail', 'share'].includes(body?.surface) ? body.surface : 'detail',
      consent_basis: 'account_terms',
    });

    return Response.json({
      comment: {
        id: comment.id,
        body,
        created_date: comment.created_date,
        author: { user_id: user.id, username: profile?.username || null, display_name: profile?.display_name || null },
        can_delete: true,
      },
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}