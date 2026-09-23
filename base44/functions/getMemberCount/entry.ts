import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

// Admin-only metric: "Total registered members" — the count of distinct
// member ACCOUNT IDs (built-in User records), never profiles, page views,
// test fixtures, or invented numbers.
//
// - Server-enforced authorization: only callers with role === 'admin' get a
//   count; everyone else gets 401/403. The number is never exposed publicly.
// - No private user records are leaked: the response contains only the count.
// - Efficient + scalable: keyset pagination over the User entity by unique id
//   in bounded batches, so memory stays flat regardless of member volume.
// - If the User entity cannot be counted via the available SDK, returns
//   available:false so the UI shows "Unavailable" rather than a guess.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized', available: false }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden', available: false }, { status: 403 });

    const BATCH = 1000;
    let total = 0;
    let cursor: string | null = null;
    let batch: any[];

    do {
      const query = cursor ? { id: { $gt: cursor } } : {};
      batch = await base44.asServiceRole.entities.User.filter(query, 'id', BATCH);
      total += batch.length;
      cursor = batch.length === BATCH ? batch[batch.length - 1].id : null;
    } while (cursor);

    return Response.json({ total, available: true });
  } catch (error) {
    return Response.json({ error: error.message, available: false }, { status: 500 });
  }
}