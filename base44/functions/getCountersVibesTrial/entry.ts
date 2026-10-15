import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Public counter for the First-1000 Vibes trial landing page. No auth required.
const VIBES_TRIAL_CAP = 1000;
const VIBES_TRIAL_SOURCE = 'vibes1000';

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const used = Number(await base44.asServiceRole.entities.TrialClaim.count({ source: VIBES_TRIAL_SOURCE })) || 0;
    return Response.json({
      total: VIBES_TRIAL_CAP,
      claims_used: used,
      spots_left: Math.max(0, VIBES_TRIAL_CAP - used),
    });
  } catch (error: any) {
    return Response.json({ total: VIBES_TRIAL_CAP, claims_used: 0, spots_left: VIBES_TRIAL_CAP });
  }
}