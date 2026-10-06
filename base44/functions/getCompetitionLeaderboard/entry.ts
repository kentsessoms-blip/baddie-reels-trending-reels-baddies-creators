import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  ORGANIZATION_ID, COMPETITION_KEY, canVote, projectPublicEntry, publicRoundProjection,
} from '../../shared/competition.ts';

// Public, paginated leaderboard for a round. Only consented, non-private
// fields are exposed. Private phone/email/profile content is never returned.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const roundId = String(body.round_id || '');
    if (!/^[0-9a-f]{24}$/i.test(roundId)) return Response.json({ error: 'Round not found.' }, { status: 404 });
    const page = Math.max(1, Number(body.page || 1));
    const limit = Math.min(50, Math.max(1, Number(body.limit || 25)));

    const roundRes = await base44.asServiceRole.entities.CompetitionRound.filter(
      { organization_id: ORGANIZATION_ID, id: roundId }, { limit: 1 }
    );
    const round = roundRes.items && roundRes.items[0];
    if (!round) return Response.json({ error: 'Round not found.' }, { status: 404 });

    const configRes = await base44.asServiceRole.entities.CompetitionConfig.filter(
      { organization_id: ORGANIZATION_ID, config_key: COMPETITION_KEY }, { limit: 1 }
    );
    const config = configRes.items && configRes.items[0] || {};

    // Only approved, consented entries appear publicly.
    const entriesRes = await base44.asServiceRole.entities.CompetitionEntry.filter(
      {
        organization_id: ORGANIZATION_ID,
        round_id: roundId,
        status: 'approved',
        competition_consent: true,
      },
      { limit: 500, sort: '-combined_score' }
    );
    const all = (entriesRes.items || []).sort((a, b) => (b.combined_score || 0) - (a.combined_score || 0));
    const start = (page - 1) * limit;
    const pageItems = all.slice(start, start + limit).map((e, i) => {
      const proj = projectPublicEntry(e);
      proj.rank_position = start + i + 1;
      return proj;
    });

    return Response.json({
      round: publicRoundProjection(round),
      voting_open: canVote(round, config),
      page,
      limit,
      total: all.length,
      has_more: start + limit < all.length,
      entries: pageItems,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}