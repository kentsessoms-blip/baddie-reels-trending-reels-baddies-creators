import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { DELETION_GRACE_DAYS, sha256Hex } from '../../shared/consentPolicy.ts';

const APP_URL = 'https://baddie.id';

// The confirmation link must point at a real route on the app's own origin,
// never at a caller-supplied host.
function appOrigin(req: Request) {
  const header = req.headers.get('x-base44-app-url') || '';
  if (/^https?:\/\//i.test(header)) return header.replace(/\/+$/, '');
  return APP_URL;
}

function maskEmail(email: string) {
  const [name, domain] = String(email || '').split('@');
  if (!domain) return '';
  return `${name.slice(0, 2)}${'*'.repeat(Math.max(2, name.length - 2))}@${domain}`;
}

// Step one of deletion: the member asks, we email a confirmation link. Nothing
// is deleted here.
export default async function (req: Request): Promise<Response> {
  try {
    if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
    if (!user?.id) return Response.json({ error: 'Sign in to request deletion.' }, { status: 401 });
    if (user.role === 'admin') {
      return Response.json({ error: 'Administrator accounts are protected. Have another administrator change your role first.' }, { status: 403 });
    }

    const origin = appOrigin(req);
    if (!origin) return Response.json({ error: 'The confirmation email could not be built.' }, { status: 500 });

    const db = base44.asServiceRole.entities;
    const open = await db.AccountDeletionRequest.filter({ user_id: user.id, status: { $in: ['awaiting_confirmation', 'scheduled'] } }, { sort: '-created_date', limit: 1 });
    const existing = (open?.items || [])[0];
    if (existing) {
      return Response.json({
        status: existing.status,
        scheduled_for: existing.scheduled_for || '',
        emailed_to: maskEmail(existing.email || user.email || ''),
        already_open: true,
      });
    }

    const token = `${crypto.randomUUID()}${crypto.randomUUID()}`.replace(/-/g, '');
    const digest = await sha256Hex(token);
    const now = new Date();
    const expires = new Date(now.getTime() + 48 * 60 * 60 * 1000);

    const created = await db.AccountDeletionRequest.create({
      user_id: user.id,
      email: user.email || '',
      status: 'awaiting_confirmation',
      token_digest: digest,
      token_expires_at: expires.toISOString(),
      requested_at: now.toISOString(),
      ip: (req.headers.get('x-forwarded-for') || '').split(',')[0].trim().slice(0, 64),
    });

    const confirmUrl = `${origin}/account-deletion/confirm?token=${token}`;
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: user.email,
        template_name: 'AccountDeletionConfirm',
        variables: {
          first_name: (user.full_name || '').split(' ')[0] || 'there',
          confirm_url: confirmUrl,
          grace_days: String(DELETION_GRACE_DAYS),
        },
        category: 'transactional',
      });
    } catch (mailError: any) {
      // No email, no confirmation link: release the request so a retry starts clean.
      console.error('deletion_confirmation_email_failed', { message: mailError?.message });
      await db.AccountDeletionRequest.update(created.id, {
        status: 'canceled',
        canceled_at: new Date().toISOString(),
        token_digest: '',
        description: 'Confirmation email could not be sent.',
      }).catch(() => {});
      return Response.json({ error: 'The confirmation email could not be sent. Please try again.' }, { status: 502 });
    }

    return Response.json({
      status: 'awaiting_confirmation',
      emailed_to: maskEmail(user.email || ''),
      grace_days: DELETION_GRACE_DAYS,
      expires_at: expires.toISOString(),
    });
  } catch (error: any) {
    console.error('requestAccountDeletion failed', { message: error?.message });
    if (error?.status === 429) {
      const { headers } = error.originalError?.response ?? error.response ?? error;
      return Response.json({ error: error.message }, { status: 429, headers: { 'Retry-After': headers?.get?.('retry-after') ?? '60' } });
    }
    return Response.json({ error: 'The deletion request could not be started.' }, { status: 500 });
  }
}