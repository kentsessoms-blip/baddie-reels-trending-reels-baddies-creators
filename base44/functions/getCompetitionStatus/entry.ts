import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  ORGANIZATION_ID, COMPETITION_KEY, STATES, publicRoundProjection,
} from '../../shared/competition.ts';

// Public competition status. Returns "in development" when the competition is
// not enabled or not launch-authorized. Never exposes private contestant data.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const configRes = await base44.asServiceRole.entities.CompetitionConfig.filter(
      { organization_id: ORGANIZATION_ID, config_key: COMPETITION_KEY },
      { limit: 1 }
    );
    const config = configRes.items && configRes.items[0] || null;

    const enabled = !!(config && config.competition_enabled && config.launch_authorized);

    const roundsRes = await base44.asServiceRole.entities.CompetitionRound.filter(
      { organization_id: ORGANIZATION_ID, competition_key: COMPETITION_KEY },
      { limit: 100, sort: '-created_date' }
    );
    const rounds = (roundsRes.items || []).filter((r) => r.launch_authorized).map(publicRoundProjection);

    return Response.json({
      competition_key: COMPETITION_KEY,
      enabled,
      public_status_message: (config && config.public_status_message) || 'Competition in development',
      legal_review_status: (config && config.legal_review_status) || 'none',
      launch_authorized: !!(config && config.launch_authorized),
      states: STATES,
      active_rounds: enabled ? rounds : [],
      proposed_membership_price_cents: config && config.proposed_membership_price_cents,
      proposed_membership_price_note: config && config.proposed_membership_price_note,
      paid_entry_gating_enabled: false, // always false until legal review
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}