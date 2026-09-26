import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

// Public: returns click counts per link id for Smart Mode ordering.
// Only responds for profiles that turned Smart Mode on; exposes no click details.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const profileId = body?.profile_id;
    if (!profileId) return Response.json({ error: "Missing profile_id" }, { status: 400 });

    const profile = await base44.asServiceRole.entities.BaddieProfile.get(profileId).catch(() => null);
    if (!profile || !profile.smart_links) return Response.json({ counts: {} });

    const clicks = await base44.asServiceRole.entities.LinkClick.filter({ profile_id: profileId }, "-created_date", 5000);
    const counts: Record<string, number> = {};
    for (const click of clicks) counts[click.link_id] = (counts[click.link_id] || 0) + 1;
    return Response.json({ counts });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}