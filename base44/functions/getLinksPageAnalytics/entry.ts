import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Owner-only performance read for the Links Page. Counts only; no visitor
// identifier is stored or returned, so there is nothing personal to expose.
const DAY = 86400000;

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'not_signed_in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const days = Number(body?.days) === 30 ? 30 : 7;
    const since = Date.now() - days * DAY;

    const [visits, clicks] = await Promise.all([
      base44.asServiceRole.entities.ProfileVisit.list('-created_date', 500),
      base44.asServiceRole.entities.LinkClick.list('-created_date', 500),
    ]);

    const mine = (row) => row.owner_id === user.id && new Date(row.created_date).getTime() >= since;
    const myVisits = visits.filter(mine);
    const myClicks = clicks.filter(mine);
    const taps = myClicks.filter((row) => row.platform !== 'vcard');
    const saves = myClicks.filter((row) => row.platform === 'vcard');

    const byLink = {};
    for (const tap of taps) {
      const key = tap.link_label || 'Link';
      byLink[key] = (byLink[key] || 0) + 1;
    }
    const topLinks = Object.entries(byLink)
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return Response.json({
      days,
      views: myVisits.length,
      taps: taps.length,
      contact_saves: saves.length,
      top_links: topLinks,
    });
  } catch (error) {
    console.log('getLinksPageAnalytics error', error?.message);
    return Response.json({ error: 'Unable to load analytics.' }, { status: 500 });
  }
}