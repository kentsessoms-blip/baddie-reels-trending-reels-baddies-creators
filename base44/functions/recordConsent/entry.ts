import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import {
  CONSENT_POLICY_VERSION,
  normalizeDecision,
  sanitizeLocale,
  sanitizePage,
  sanitizeSource,
  sanitizeVisitorId,
} from '../../shared/consentPolicy.ts';

// Public: any visitor can record a consent decision, signed in or not. The
// record is append-only history written with the service role, because an
// anonymous visitor has no account to own a row.
export default async function (req: Request): Promise<Response> {
  try {
    if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });
    const body = await req.json().catch(() => ({}));
    const visitorId = sanitizeVisitorId(body.visitor_id);
    if (!visitorId) return Response.json({ error: 'A visitor id is required.' }, { status: 400 });

    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
    const decision = normalizeDecision(body);

    const record = await base44.asServiceRole.entities.ConsentRecord.create({
      visitor_id: visitorId,
      user_id: user?.id || '',
      choice: decision.choice,
      analytics: decision.analytics,
      advertising: decision.advertising,
      policy_version: String(body.policy_version || CONSENT_POLICY_VERSION).slice(0, 32),
      page: sanitizePage(body.page),
      locale: sanitizeLocale(body.locale),
      source: sanitizeSource(body.source),
    });

    // A member who chose as a visitor and then signed in keeps one history: the
    // older rows are linked to the account, their decisions are not changed.
    if (user?.id) {
      await base44.asServiceRole.entities.ConsentRecord
        .updateMany({ visitor_id: visitorId, user_id: '' }, { $set: { user_id: user.id } })
        .catch(() => {});
    }

    return Response.json({
      ok: true,
      id: record.id,
      choice: decision.choice,
      analytics: decision.analytics,
      advertising: decision.advertising,
      recorded_at: record.created_date || new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('recordConsent failed', { message: error?.message });
    if (error?.status === 429) {
      const { headers } = error.originalError?.response ?? error.response ?? error;
      return Response.json({ error: error.message }, { status: 429, headers: { 'Retry-After': headers?.get?.('retry-after') ?? '60' } });
    }
    return Response.json({ error: 'The consent record could not be saved.' }, { status: 500 });
  }
}