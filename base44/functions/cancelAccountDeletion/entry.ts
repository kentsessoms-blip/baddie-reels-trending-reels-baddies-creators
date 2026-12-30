import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { asArray } from '../../shared/consentPolicy.ts';

// The member calls off their own deletion inside the grace period.
export default async function (req: Request): Promise<Response> {
  try {
    if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
    if (!user?.id) return Response.json({ error: 'Sign in to cancel deletion.' }, { status: 401 });

    const db = base44.asServiceRole.entities;
    const open = await db.AccountDeletionRequest.filter(
      { user_id: user.id, status: { $in: ['awaiting_confirmation', 'scheduled'] } },
      { sort: '-created_date', limit: 5 },
    );
    const rows = asArray(open);
    if (!rows.length) return Response.json({ status: 'none' });

    const now = new Date().toISOString();
    for (const row of rows) {
      await db.AccountDeletionRequest.update(row.id, {
        status: 'canceled',
        canceled_at: now,
        token_digest: '',
      });
    }
    return Response.json({ status: 'canceled', canceled_at: now, count: rows.length });
  } catch (error: any) {
    console.error('cancelAccountDeletion failed', { message: error?.message });
    if (error?.status === 429) {
      const { headers } = error.originalError?.response ?? error.response ?? error;
      return Response.json({ error: error.message }, { status: 429, headers: { 'Retry-After': headers?.get?.('retry-after') ?? '60' } });
    }
    return Response.json({ error: 'The deletion could not be canceled.' }, { status: 500 });
  }
}