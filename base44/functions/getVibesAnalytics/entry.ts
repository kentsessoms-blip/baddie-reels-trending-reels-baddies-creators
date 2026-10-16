import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const profiles = await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: user.id }, '-created_date', 1);
    const profile = profiles[0];
    if (!profile) return Response.json({ views: 0, likes: 0, engagement: 0 });

    const reels = await base44.asServiceRole.entities.BaddieLink.filter(
      { profile_id: profile.id, category: 'reel' },
      '-created_date',
      100
    );
    const reelIds = reels.map((reel: any) => reel.id);
    const viewCount = await base44.asServiceRole.entities.ShortViewEvent.count({
      short_creator_user_id: user.id,
      event_type: 'play',
    });
    if (!reelIds.length) return Response.json({ views: viewCount, likes: 0, engagement: 0 });

    const engagement = await base44.asServiceRole.entities.VibeEngagement.aggregate({
      query: { vibe_id: { $in: reelIds }, status: 'active' },
      groupBy: 'type',
      limit: 10,
    });
    const rows = engagement.rows || [];
    const likes = Number(rows.find((row: any) => row.type === 'like')?.count || 0);
    const comments = Number(rows.find((row: any) => row.type === 'comment')?.count || 0);
    return Response.json({ views: viewCount, likes, engagement: likes + comments });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}