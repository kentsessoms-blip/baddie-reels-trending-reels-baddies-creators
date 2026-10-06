// Server-side audit trail for high-impact admin operations. Best effort:
// a logging failure never blocks the admin action, but it is reported.
export async function writeAdminAudit(
  base44: any,
  actor: any,
  action: string,
  target: { user_id?: string; email?: string } = {},
  details: Record<string, unknown> = {},
): Promise<void> {
  try {
    await base44.asServiceRole.entities.AdminAuditLog.create({
      action,
      actor_user_id: String(actor?.id || ''),
      target_user_id: String(target.user_id || 'n/a'),
      ...(target.email ? { target_email: String(target.email) } : {}),
      details: JSON.stringify(details || {}).slice(0, 4000),
    });
  } catch (_err) {
    console.error('admin_audit_failed', action);
  }
}