import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { loadShortsConfig, SHORTS_ORG_ID } from '../../shared/shortsConfig.ts';
import { removeFollowsBetween } from '../../shared/userBlocks.ts';

// Block / unblock another account.
// Blocked users are excluded from feeds, recommendations and interaction in the
// backend functions that build those results — not filtered in the UI.

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || '');
    let targetId = String(body?.user_id || '');
    // A viewer never sees another member's user id in the feed, so a surface can
    // name the creator by their public profile id and the owner is resolved here.
    if (!targetId && /^[a-f0-9]{24}$/i.test(String(body?.profile_id || ''))) {
      const owner = (await base44.asServiceRole.entities.BaddieProfile.filter({ id: String(body.profile_id) }, '-created_date', 1))[0];
      targetId = String(owner?.created_by_id || '');
    }
    if (!targetId) return Response.json({ error: 'missing_user_id' }, { status: 400 });
    if (targetId === user.id) return Response.json({ error: 'cannot_block_self' }, { status: 400 });

    await loadShortsConfig(base44); // ensures shorts config exists before interaction

    if (action === 'block') {
      const existing = await base44.asServiceRole.entities.UserBlock.filter(
        { blocker_user_id: user.id, blocked_user_id: targetId },
        '-created_date',
        1
      );
      if (existing.length) {
        await removeFollowsBetween(base44, user.id, targetId);
        return Response.json({ blocked: true, duplicate: true });
      }
      await base44.asServiceRole.entities.UserBlock.create({
        organization_id: SHORTS_ORG_ID,
        blocker_user_id: user.id,
        blocked_user_id: targetId,
        reason: String(body?.reason || '').slice(0, 300) || undefined,
      });
      await removeFollowsBetween(base44, user.id, targetId);
      return Response.json({ blocked: true });
    }

    if (action === 'unblock') {
      const existing = await base44.asServiceRole.entities.UserBlock.filter(
        { blocker_user_id: user.id, blocked_user_id: targetId },
        '-created_date',
        50
      );
      for (const row of existing) {
        await base44.asServiceRole.entities.UserBlock.delete(row.id);
      }
      return Response.json({ blocked: false });
    }

    return Response.json({ error: 'invalid_action' }, { status: 400 });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}