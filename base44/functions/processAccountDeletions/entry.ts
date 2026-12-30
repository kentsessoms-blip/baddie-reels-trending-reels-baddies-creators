import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { asArray } from '../../shared/consentPolicy.ts';
import { deleteMemberData } from '../../shared/deleteMemberData.ts';
import { writeAdminAudit } from '../../shared/adminAudit.ts';

// Runs daily from the Account Deletion Processing workflow. Only requests whose
// 14 day grace period has ended are touched; anything canceled never matches.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const actor = await base44.auth.me().catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
    if (!actor) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (actor.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const db = base44.asServiceRole.entities;
    const now = new Date().toISOString();
    const due = await db.AccountDeletionRequest.filter(
      { status: 'scheduled', scheduled_for: { $lte: now } },
      { sort: 'scheduled_for', limit: 10 },
    );

    const results: any[] = [];
    for (const row of asArray(due)) {
      try {
        // Personal data: profiles, links, reels, messages, contacts, bookings.
        await deleteMemberData(db, row.user_id);
        // Cards are set inactive so the physical product can be reissued.
        await db.NfcCard.updateMany(
          { owner_id: row.user_id },
          { $set: { status: 'disabled', owner_id: '', assigned_profile_id: '', assigned_username: '', claimed: false } },
        );
        await db.User.delete(row.user_id).catch((err: any) => {
          console.error('deletion_user_remove_failed', { user_id: row.user_id, message: err?.message });
        });
        await writeAdminAudit(
          base44,
          { id: 'system' },
          'account_deletion_completed',
          { user_id: row.user_id, email: row.email || '' },
          { request_id: row.id, scheduled_for: row.scheduled_for, retention: 'payment_and_tax_records' },
        );
        await db.AccountDeletionRequest.update(row.id, {
          status: 'completed',
          completed_at: new Date().toISOString(),
          email: '',
          ip: '',
          token_digest: '',
          description: 'Personal data removed. Payment and tax records retained as the law requires.',
        });
        results.push({ request_id: row.id, done: true });
      } catch (err: any) {
        console.error('account_deletion_failed', { request_id: row.id, message: err?.message });
        results.push({ request_id: row.id, done: false, error: 'Deletion did not finish; it will retry on the next run.' });
      }
    }

    return Response.json({ ran_at: now, processed: results.length, results });
  } catch (error: any) {
    console.error('processAccountDeletions failed', { message: error?.message });
    if (error?.status === 429) {
      const { headers } = error.originalError?.response ?? error.response ?? error;
      return Response.json({ error: error.message }, { status: 429, headers: { 'Retry-After': headers?.get?.('retry-after') ?? '60' } });
    }
    return Response.json({ error: 'Deletion processing failed.' }, { status: 500 });
  }
}