import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

import { isReservedUsername } from '../../shared/reservedUsernames.ts';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await req.json();
    const username = String(body?.username || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (username.length < 2) return Response.json({ status: 'invalid', username, message: 'Use at least 2 letters, numbers, or underscores.' });
    if (username.length > 30) return Response.json({ status: 'invalid', username, message: 'Keep it under 30 characters.' });
    if (isReservedUsername(username)) return Response.json({ status: 'reserved', username, message: 'That username is reserved.' });
    const existing = await base44.asServiceRole.entities.BaddieProfile.filter({ username });
    return Response.json({ status: existing.length ? 'taken' : 'available', username });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}