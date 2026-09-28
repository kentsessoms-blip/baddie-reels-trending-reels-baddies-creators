import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

export default async function(req: Request): Promise<Response> {
  try {
    const body = await req.json().catch(() => ({}));
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const requestId = body.request_id;
    const decision = body.decision;
    const note = body.note ? String(body.note).slice(0, 1000) : '';
    if (!requestId) return Response.json({ error: 'request_id required' }, { status: 400 });
    if (decision !== 'approve' && decision !== 'deny') {
      return Response.json({ error: 'decision must be approve or deny' }, { status: 400 });
    }

    const vr = await base44.asServiceRole.entities.VerificationRequest.get(requestId);
    if (!vr) return Response.json({ error: 'Verification request not found' }, { status: 404 });

    const status = decision === 'approve' ? 'approved' : 'denied';
    await base44.asServiceRole.entities.VerificationRequest.update(requestId, {
      status,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      admin_note: note,
    });

    if (decision === 'approve' && vr.profile_id) {
      await base44.asServiceRole.entities.BaddieProfile.update(vr.profile_id, { verified: true });
    }

    if (vr.user_email) {
      const subject = decision === 'approve' ? "You're verified on BaddieLink" : 'BaddieLink verification update';
      const emailBody = decision === 'approve'
        ? `Hi ${vr.display_name || vr.username || ''},\n\nYour BaddieLink verification request has been approved. The verified badge is now on your profile.\n\n— The BaddieLink Team`
        : `Hi ${vr.display_name || vr.username || ''},\n\nWe reviewed your verification request and weren't able to approve it at this time.${note ? ' Note: ' + note : ''}\n\n— The BaddieLink Team`;
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({ to: vr.user_email, subject, body: emailBody });
      } catch (e) {
        console.error('verification email failed:', e);
      }
    }

    try {
      await base44.asServiceRole.entities.AdminAuditLog.create({
        action: 'verification_' + decision,
        target_user_id: vr.user_id || '',
        target_email: vr.user_email || '',
        details: JSON.stringify({ request_id: requestId, profile_id: vr.profile_id, note }),
      });
    } catch (e) {
      console.error('audit log failed:', e);
    }

    return Response.json({ ok: true, status });
  } catch (error) {
    return Response.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}