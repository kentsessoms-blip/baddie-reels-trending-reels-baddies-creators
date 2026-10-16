import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { REEL_CATEGORY } from '../../shared/reels.ts';
import { locationTags } from '../../shared/memberLocation.ts';

const REASONS = ['inappropriate', 'harassment', 'spam', 'copyright', 'other'];

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    let user: any = null;
    try { user = await base44.auth.me(); } catch { user = null; }

    const body = await req.json().catch(() => ({}));
    const vibeId = String(body?.vibe_id || '');
    const reason = String(body?.reason || '');
    const detail = String(body?.detail || '').replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 1000);

    if (!vibeId || vibeId.length < 12) return Response.json({ error: 'invalid_vibe' }, { status: 400 });
    if (!REASONS.includes(reason)) return Response.json({ error: 'invalid_reason' }, { status: 400 });

    const reels = await base44.asServiceRole.entities.BaddieLink.filter(
      { id: vibeId, category: REEL_CATEGORY },
      '-created_date',
      1
    );
    const reel = reels[0];
    if (!reel) return Response.json({ error: 'vibe_not_found' }, { status: 404 });

    let profile: any = null;
    if (reel.profile_id) {
      const profiles = await base44.asServiceRole.entities.BaddieProfile.filter(
        { id: reel.profile_id },
        '-created_date',
        1
      );
      profile = profiles[0];
    }

    await base44.asServiceRole.entities.ModerationReport.create({
      ...locationTags(profile),
      reporter_user_id: user?.id || '',
      profile_id: reel.profile_id || '',
      profile_username: profile?.username || '',
      profile_owner_id: reel.created_by_id || profile?.created_by_id || '',
      reason,
      detail: detail || undefined,
      status: 'open',
      action_taken: 'none',
      reported_vibe_id: vibeId,
      reported_vibe_title: reel.label || 'Untitled vibe',
    });

    return Response.json({ reported: true });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}