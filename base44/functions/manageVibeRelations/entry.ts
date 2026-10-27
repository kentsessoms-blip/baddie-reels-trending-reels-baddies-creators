import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { loadShortsConfig } from '../../shared/shortsConfig.ts';
import { publicReelFilter, profileIsFeedEligible, reelIsPlayable, reelGates } from '../../shared/reels.ts';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => e.status === 401 ? null : Promise.reject(e));
    if (!user?.id) return Response.json({ error: 'Sign in to repost or manage tags.' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const vibeId = typeof body.vibe_id === 'string' ? body.vibe_id : '';
    const action = body.action;
    if (!/^[a-zA-Z0-9_-]{12,64}$/.test(vibeId) || !['state', 'repost', 'tag', 'untag'].includes(action)) return Response.json({ error: 'Invalid request.' }, { status: 400 });
    const db = base44.asServiceRole.entities;
    // Removal remains available even after the original post becomes unavailable.
    if (action === 'repost' && body.enabled === false) {
      await db.VibeRelation.deleteMany({ vibe_id: vibeId, type: 'repost', actor_user_id: user.id });
      return Response.json({ ok: true });
    }
    if (action === 'untag') {
      if (typeof body.tag_id !== 'string' || !/^[a-zA-Z0-9_-]{12,64}$/.test(body.tag_id)) return Response.json({ error: 'Invalid tag.' }, { status: 400 });
      const rows = await db.VibeRelation.filter({ id: body.tag_id, vibe_id: vibeId, type: 'tag' }, '-created_date', 1);
      const tag = rows[0];
      if (!tag || (tag.actor_user_id !== user.id && tag.target_user_id !== user.id)) return Response.json({ error: 'You can only remove your own tags.' }, { status: 403 });
      await db.VibeRelation.delete(tag.id);
      return Response.json({ ok: true });
    }
    const { config } = await loadShortsConfig(base44);
    const gate = reelGates(config, user);
    if (!gate.live) return Response.json({ available: false, error: action === 'state' ? undefined : 'BaddieVibes is not available.' }, { status: action === 'state' ? 200 : 403 });
    const links = await db.BaddieLink.filter({ ...publicReelFilter(), id: vibeId }, '-created_date', 1);
    const vibe = links[0];
    const profiles = vibe ? await db.BaddieProfile.filter({ id: vibe.profile_id }, '-created_date', 1) : [];
    const profile = profiles[0];
    const audience = vibe ? await db.VibeAudience.filter({ vibe_id: vibeId }, '-created_date', 1) : [];
    const blocked = profile ? await db.UserBlock.count({ $or: [{ blocker_user_id: user.id, blocked_user_id: profile.created_by_id }, { blocker_user_id: profile.created_by_id, blocked_user_id: user.id }] }) : 0;
    const available = !!vibe && profileIsFeedEligible(profile) && reelIsPlayable(vibe) && (!audience[0] || audience[0].audience === 'public') && !blocked;
    if (!available) return Response.json({ available: false, error: action === 'state' ? undefined : 'Only available public vibes can be reposted or tagged.' }, { status: action === 'state' ? 200 : 403 });
    const owner = profile.created_by_id === user.id;
    if (action === 'state') {
      const [mine, tags] = await Promise.all([
        db.VibeRelation.count({ vibe_id: vibeId, type: 'repost', actor_user_id: user.id }),
        db.VibeRelation.filter({ vibe_id: vibeId, type: 'tag', ...(owner ? {} : { target_user_id: user.id }) }, '-created_date', 5),
      ]);
      return Response.json({ available: true, reposted: mine > 0, can_tag: owner, tags: tags.map((tag) => ({ id: tag.id, username: tag.target_username })) });
    }
    if (action === 'repost') {
      if (body.enabled !== true) return Response.json({ error: 'Choose whether to repost.' }, { status: 400 });
      const query = { vibe_id: vibeId, type: 'repost', actor_user_id: user.id };
      if (!(await db.VibeRelation.count(query))) await db.VibeRelation.create({ ...query, target_user_id: user.id });
      return Response.json({ ok: true });
    }
    if (!owner) return Response.json({ error: 'Only the creator can tag members in this vibe.' }, { status: 403 });
    const username = typeof body.username === 'string' ? body.username.trim().replace(/^@/, '').toLowerCase() : '';
    if (!/^[a-z0-9_.-]{1,80}$/.test(username)) return Response.json({ error: 'Enter a valid member handle.' }, { status: 400 });
    const targets = await db.BaddieProfile.filter({ username, visibility: 'public', is_age_restricted: { $ne: true }, adults_only: { $ne: true } }, '-created_date', 1);
    const target = targets[0];
    if (!target?.created_by_id || !profileIsFeedEligible(target)) return Response.json({ error: 'No available public member has that handle.' }, { status: 404 });
    const targetBlocks = await db.UserBlock.count({ $or: [{ blocker_user_id: user.id, blocked_user_id: target.created_by_id }, { blocker_user_id: target.created_by_id, blocked_user_id: user.id }] });
    if (targetBlocks) return Response.json({ error: 'This member cannot be tagged.' }, { status: 403 });
    const tagQuery = { vibe_id: vibeId, type: 'tag', target_user_id: target.created_by_id };
    if (await db.VibeRelation.count(tagQuery)) return Response.json({ ok: true });
    if (await db.VibeRelation.count({ vibe_id: vibeId, type: 'tag' }) >= 5) return Response.json({ error: 'A vibe can tag up to five members.' }, { status: 400 });
    await db.VibeRelation.create({ ...tagQuery, actor_user_id: user.id, target_username: target.username });
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}