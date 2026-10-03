import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { entitlementFor } from '../../shared/premiumTrial.ts';

// Member-facing entitlement read. Returns whether the caller is premium right
// now (purchased/comped plan, or an active server-timestamped Premium trial),
// the authoritative expiry, and honest post-expiry status.
// Simulation: `simulate_now` is only honoured for admins (test clock).
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const profiles = await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: user.id });
    const profile = (profiles || [])[0] || null;

    let nowMs = Date.now();
    if (body?.simulate_now && user.role === 'admin') {
      const simulated = new Date(body.simulate_now).getTime();
      if (Number.isFinite(simulated)) nowMs = simulated;
    }

    const entitlement = await entitlementFor(base44, { userId: user.id, profile, nowMs });
    return Response.json({ ...entitlement, is_admin: user.role === 'admin' });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}