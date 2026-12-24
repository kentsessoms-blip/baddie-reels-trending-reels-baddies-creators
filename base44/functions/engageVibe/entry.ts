import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { isBlockedBetween } from '../../shared/userBlocks.ts';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || '');
    const vibeId = String(body?.vibe_id || '');
    if (!vibeId || vibeId.length < 12 || !['get', 'toggle_like', 'toggle_save', 'comment'].includes(action)) {
      return Response.json({ error: 'invalid_request' }, { status: 400 });
    }

    const vibe = (await base44.asServiceRole.entities.BaddieLink.filter({ id: vibeId, category: 'reel', reel_status: 'published', enabled: { $ne: false } }, '-created_date', 1))[0];
    if (!vibe) return Response.json({ error: 'vibe_not_found' }, { status: 404 });
    if (action !== 'get' && await isBlockedBetween(base44, user.id, vibe.created_by_id)) {
      return Response.json({ error: 'vibe_unavailable' }, { status: 403 });
    }

    const [likes, comments, saves, mineLike, mineSave] = await Promise.all([
      base44.asServiceRole.entities.VibeEngagement.filter({ vibe_id: vibeId, type: 'like', status: 'active' }, '-created_date', 1000),
      base44.asServiceRole.entities.VibeEngagement.filter({ vibe_id: vibeId, type: 'comment', status: 'active' }, '-created_date', 50),
      base44.asServiceRole.entities.VibeEngagement.filter({ vibe_id: vibeId, type: 'save', status: 'active' }, '-created_date', 1000),
      base44.asServiceRole.entities.VibeEngagement.filter({ vibe_id: vibeId, user_id: user.id, type: 'like', status: 'active' }, '-created_date', 1),
      base44.asServiceRole.entities.VibeEngagement.filter({ vibe_id: vibeId, user_id: user.id, type: 'save', status: 'active' }, '-created_date', 1),
    ]);

    if (action === 'toggle_like') {
      if (mineLike[0]) await base44.asServiceRole.entities.VibeEngagement.update(mineLike[0].id, { status: 'removed' });
      else {
        await base44.asServiceRole.entities.VibeEngagement.create({ vibe_id: vibeId, user_id: user.id, type: 'like', status: 'active' });
        if (vibe.created_by_id && vibe.created_by_id !== user.id) await base44.asServiceRole.entities.VibeNotification.create({ recipient_user_id: vibe.created_by_id, actor_user_id: user.id, actor_name: user.full_name || 'A Baddie', type: 'like', vibe_id: vibeId });
      }
      return Response.json({ liked: !mineLike[0], likes_count: likes.length + (mineLike[0] ? -1 : 1) });
    }

    if (action === 'toggle_save') {
      if (mineSave[0]) await base44.asServiceRole.entities.VibeEngagement.update(mineSave[0].id, { status: 'removed' });
      else await base44.asServiceRole.entities.VibeEngagement.create({ vibe_id: vibeId, user_id: user.id, type: 'save', status: 'active' });
      return Response.json({ saved: !mineSave[0], saves_count: saves.length + (mineSave[0] ? -1 : 1) });
    }

    if (action === 'comment') {
      const comment = String(body?.body || '').replace(/[\u0000-\u001F\u007F]/g, '').trim();
      if (!comment || comment.length > 500) return Response.json({ error: 'invalid_comment' }, { status: 400 });
      const profile = (await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: user.id }, '-created_date', 1))[0];
      const created = await base44.asServiceRole.entities.VibeEngagement.create({
        vibe_id: vibeId,
        user_id: user.id,
        type: 'comment',
        body: comment,
        author_username: profile?.username || '',
        author_display_name: profile?.display_name || user.full_name || '',
        status: 'active',
      });
      if (vibe.created_by_id && vibe.created_by_id !== user.id) {
        await base44.asServiceRole.entities.VibeNotification.create({ recipient_user_id: vibe.created_by_id, actor_user_id: user.id, actor_name: profile?.display_name || user.full_name || 'A Baddie', type: 'comment', vibe_id: vibeId, comment_preview: comment.slice(0, 160) });
      }
      return Response.json({ comment: created, comments_count: comments.length + 1 });
    }

    return Response.json({
      liked: !!mineLike[0],
      likes_count: likes.length,
      saved: !!mineSave[0],
      saves_count: saves.length,
      comments: comments.map((comment: any) => ({ id: comment.id, body: comment.body, author_username: comment.author_username, author_display_name: comment.author_display_name, created_date: comment.created_date })),
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}