import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  ORGANIZATION_ID, projectPublicEntry, publicRoundProjection,
} from '../../shared/competition.ts';

// Public contest entry detail. Only consented, non-private fields are
// returned. Private phone/email/profile content is never exposed.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const entryId = String(body.entry_id || '');
    if (!entryId || !/^[0-9a-f]{24}$/i.test(entryId)) return Response.json({ error: 'Entry not found' }, { status: 404 });

    const res = await base44.asServiceRole.entities.CompetitionEntry.filter(
      { organization_id: ORGANIZATION_ID, id: entryId }, { limit: 1 }
    );
    const entry = res.items && res.items[0];
    if (!entry) return Response.json({ error: 'Entry not found' }, { status: 404 });
    if (!entry.competition_consent || entry.status !== 'approved') {
      return Response.json({ error: 'This entry is not publicly available.' }, { status: 404 });
    }
    const roundRes = await base44.asServiceRole.entities.CompetitionRound.filter(
      { organization_id: ORGANIZATION_ID, id: entry.round_id }, { limit: 1 }
    );
    const round = roundRes.items && roundRes.items[0];
    return Response.json({ entry: projectPublicEntry(entry), round: round ? publicRoundProjection(round) : null });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}