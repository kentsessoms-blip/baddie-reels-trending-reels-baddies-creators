import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { clientIp, hashVisitor, honeypotTripped, tooFast } from '../../shared/aiGuard.ts';
import { clampText } from '../../shared/aiEngine.ts';
import { findProfileByUsername } from '../../shared/profileLookup.ts';
import { locationTags } from '../../shared/memberLocation.ts';

// Public profile reporting. Reports land in the existing ModerationReport
// queue — the same list admins already review for vibes — and are readable only
// by admins. Nothing here changes the reported profile: only a human moderator
// acts on a report, so reporting can never punish a member automatically.

const REASONS = ['spam', 'impersonation', 'harassment', 'inappropriate', 'other'];
const REPORTS_PER_HOUR = 5;
const HASH_SCOPE = 'baddietap';

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));

    // Silent success for bot-shaped submissions: the hidden field is never
    // visible to a person, so filling it means no report is filed.
    if (honeypotTripped(body?.company)) return Response.json({ reported: true });

    const username = clampText(body?.username, 40).replace(/^@/, '').toLowerCase();
    const reason = REASONS.includes(String(body?.reason || '')) ? String(body.reason) : '';
    const detail = clampText(body?.detail, 1000);

    if (!username) return Response.json({ error: 'invalid_profile' }, { status: 400 });
    if (!reason) return Response.json({ error: 'invalid_reason' }, { status: 400 });
    if (tooFast(body?.elapsed_ms)) {
      return Response.json({ error: 'Please take a moment and try again.' }, { status: 429 });
    }

    const profile = await findProfileByUsername(base44, username);
    if (!profile) return Response.json({ error: 'profile_not_found' }, { status: 404 });

    const reporter = await base44.auth.me().catch(() => null);
    const ipHash = await hashVisitor(clientIp(req), HASH_SCOPE);

    // Abuse control for signed-out visitors: a per-connection hourly cap plus
    // one open report per profile/reason per reporter identity. Only the salted
    // hash is stored, never the raw address.
    if (ipHash) {
      const recent = await base44.asServiceRole.entities.ModerationReport.count({
        reporter_ip_hash: ipHash,
        created_date: { $gte: new Date(Date.now() - 3600000).toISOString() },
      });
      if (recent >= REPORTS_PER_HOUR) {
        return Response.json({ error: 'Too many reports from this connection. Try again later.' }, { status: 429 });
      }
    }

    const identity = reporter?.id
      ? { reporter_user_id: reporter.id }
      : (ipHash ? { reporter_ip_hash: ipHash } : {});
    if (Object.keys(identity).length) {
      const duplicate = await base44.asServiceRole.entities.ModerationReport.filter(
        { profile_id: profile.id, reason, status: 'open', ...identity },
        '-created_date',
        1
      );
      if (duplicate.length) return Response.json({ reported: true, duplicate: true });
    }

    await base44.asServiceRole.entities.ModerationReport.create({
      ...locationTags(profile),
      reporter_user_id: reporter?.id || '',
      reporter_ip_hash: ipHash || '',
      profile_id: profile.id,
      profile_username: profile.username || username,
      profile_owner_id: profile.created_by_id || '',
      reason,
      detail: detail || undefined,
      status: 'open',
      action_taken: 'none',
    });

    return Response.json({ reported: true });
  } catch (error: any) {
    console.error('reportProfile failed:', error?.message || error);
    return Response.json({ error: 'report_failed' }, { status: 500 });
  }
}