import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { asArray, DELETION_GRACE_DAYS, sha256Hex } from '../../shared/consentPolicy.ts';

// Step two: the emailed link. The token is the only thing this endpoint trusts,
// and it is matched against a stored digest, never against a member id the
// caller supplies.
export default async function (req: Request): Promise<Response> {
  try {
    if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });
    const body = await req.json().catch(() => ({}));
    const token = String(body.token || '').trim();
    if (!/^[A-Za-z0-9]{16,128}$/.test(token)) {
      return Response.json({ error: 'This confirmation link is not valid.' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);
    const db = base44.asServiceRole.entities;
    const digest = await sha256Hex(token);
    const found = await db.AccountDeletionRequest.filter({ token_digest: digest }, { sort: '-created_date', limit: 1 });
    const request = asArray(found)[0];
    if (!request) return Response.json({ error: 'This confirmation link is not valid.' }, { status: 404 });

    if (request.status === 'completed') {
      return Response.json({ status: 'completed', already: true });
    }
    if (request.status === 'canceled') {
      return Response.json({ error: 'This deletion request was canceled. Start a new one from your Privacy Center.' }, { status: 409 });
    }
    if (request.status === 'scheduled') {
      return Response.json({ status: 'scheduled', scheduled_for: request.scheduled_for || '' });
    }
    if (request.token_expires_at && new Date(request.token_expires_at).getTime() < Date.now()) {
      return Response.json({ error: 'This confirmation link has expired. Request deletion again from your Privacy Center.' }, { status: 410 });
    }

    const now = new Date();
    const scheduledFor = new Date(now.getTime() + DELETION_GRACE_DAYS * 24 * 60 * 60 * 1000);
    await db.AccountDeletionRequest.update(request.id, {
      status: 'scheduled',
      confirmed_at: now.toISOString(),
      scheduled_for: scheduledFor.toISOString(),
      token_digest: '',
    });

    return Response.json({
      status: 'scheduled',
      scheduled_for: scheduledFor.toISOString(),
      grace_days: DELETION_GRACE_DAYS,
    });
  } catch (error: any) {
    console.error('confirmAccountDeletion failed', { message: error?.message });
    if (error?.status === 429) {
      const { headers } = error.originalError?.response ?? error.response ?? error;
      return Response.json({ error: error.message }, { status: 429, headers: { 'Retry-After': headers?.get?.('retry-after') ?? '60' } });
    }
    return Response.json({ error: 'The confirmation could not be completed.' }, { status: 500 });
  }
}