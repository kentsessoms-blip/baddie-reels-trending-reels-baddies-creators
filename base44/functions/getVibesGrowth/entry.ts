import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

const RANGES = [7, 30, 90];

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const days = RANGES.includes(Number(body?.days)) ? Number(body.days) : 30;
    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    start.setUTCDate(start.getUTCDate() - (days - 1));
    const since = start.toISOString();

    const db = base44.asServiceRole.entities;
    const profile = (await db.BaddieProfile.filter({ created_by_id: user.id }, '-created_date', 1))[0];
    const reelIds: string[] = [];
    if (profile) {
      let cursor;
      do {
        const page = await db.BaddieLink.filter({ profile_id: profile.id, category: 'reel' }, { limit: 100, fields: ['id'], cursor });
        reelIds.push(...page.items.map((r: any) => r.id));
        cursor = page.has_more ? page.next_cursor : null;
      } while (cursor);
    }

    const bucket = { field: 'created_date', unit: 'day' };
    const [viewAgg, likeAgg, followAgg, viewTotal, likeTotal, followTotal] = await Promise.all([
      db.ShortViewEvent.aggregate({ query: { short_creator_user_id: user.id, event_type: 'play', created_date: { $gte: since } }, dateBucket: bucket, limit: 400 }),
      reelIds.length ? db.VibeEngagement.aggregate({ query: { vibe_id: { $in: reelIds }, type: 'like', status: 'active', created_date: { $gte: since } }, dateBucket: bucket, limit: 400 }) : { rows: [] },
      db.Follow.aggregate({ query: { target_user_id: user.id, created_date: { $gte: since } }, dateBucket: bucket, limit: 400 }),
      db.ShortViewEvent.count({ short_creator_user_id: user.id, event_type: 'play' }),
      reelIds.length ? db.VibeEngagement.count({ vibe_id: { $in: reelIds }, type: 'like', status: 'active' }) : 0,
      db.Follow.count({ target_user_id: user.id }),
    ]);

    const toMap = (agg: any) => {
      const map = new Map<string, number>();
      for (const row of agg?.rows || []) {
        const key = String(row.bucket ?? row.date ?? row.created_date ?? '').slice(0, 10);
        if (key) map.set(key, Number(row.count || 0));
      }
      return map;
    };
    const v = toMap(viewAgg), l = toMap(likeAgg), f = toMap(followAgg);
    const series = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setUTCDate(start.getUTCDate() + i);
      const key = d.toISOString().slice(0, 10);
      series.push({ date: key, views: v.get(key) || 0, likes: l.get(key) || 0, followers: f.get(key) || 0 });
    }
    return Response.json({
      days,
      series,
      totals: { views: viewTotal, likes: likeTotal, followers: followTotal },
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}