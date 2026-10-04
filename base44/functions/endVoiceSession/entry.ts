import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { refundSeconds } from '../../shared/voiceAllowance.ts';

// Visitor- or system-facing: ends a voice session and reconciles the actual
// billable duration against the reserved seconds. Unused reservation is
// refunded to the host profile's shared allowance. Duration is server-side
// (ended_at - started_at), never a browser-supplied timer.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const sessionId = String(body?.session_id || '');
    if (!sessionId) return Response.json({ error: 'session_id required' }, { status: 400 });

    const session = await base44.asServiceRole.entities.VoiceSession.get(sessionId).catch(() => null);
    if (!session) return Response.json({ error: 'Session not found' }, { status: 404 });

    // Idempotent: already ended sessions return the same result.
    if (session.status === 'ended') {
      return Response.json({ session, replayed: true });
    }

    // Only the visitor, host, or admin can end a session.
    const isVisitor = session.visitor_user_id === user.id;
    const isHost = session.host_user_id === user.id;
    const isAdmin = user.role === 'admin';
    if (!isVisitor && !isHost && !isAdmin) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Compute server-side billable duration.
    const startedAt = new Date(session.started_at).getTime();
    const endedAt = Date.now();
    const durationSeconds = Math.max(0, Math.floor((endedAt - startedAt) / 1000));

    const reserved = session.reserved_seconds || 0;
    const refund = Math.max(0, reserved - durationSeconds);

    // Refund unused reservation.
    if (refund > 0) {
      const allowanceRows = await base44.asServiceRole.entities.VoiceAllowance.filter(
        { profile_id: session.profile_id, organization_id: 'baddietap' },
        '-created_date',
        1
      );
      const allowance = (allowanceRows || [])[0];
      if (allowance) {
        await refundSeconds(base44, allowance.id, refund);
      }
    }

    const endReason = body?.idle_timeout === true ? 'idle' : String(body?.end_reason || 'normal');
    const updated = await base44.asServiceRole.entities.VoiceSession.update(sessionId, {
      status: 'ended',
      ended_at: new Date(endedAt).toISOString(),
      duration_seconds: durationSeconds,
      idle_timeout: body?.idle_timeout === true,
      end_reason: ['normal', 'idle', 'quota_exhausted', 'session_limit', 'visitor_disconnected', 'provider_error', 'admin_ended'].includes(endReason) ? endReason : 'normal',
    });

    return Response.json({
      session: updated,
      duration_seconds: durationSeconds,
      refunded_seconds: refund,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}