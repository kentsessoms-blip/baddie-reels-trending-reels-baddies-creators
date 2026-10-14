import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { ensureAiConfig, loadMemberState, saveMemberState, AI_ORG } from '../../shared/aiConfig.ts';
import { countUsage, recordUsage } from '../../shared/aiUsage.ts';
import { redactedExcerpt, hashVisitor, clientIp } from '../../shared/aiGuard.ts';
import { clampText } from '../../shared/aiEngine.ts';
import { findProfileByUsername } from '../../shared/profileLookup.ts';

// "Report this answer" — available on every AI receptionist reply for everyone,
// including free members' visitors (safety applies to all tiers). Files a flag
// into the human-review queue with a REDACTED excerpt, and counts against a
// per-IP hourly cap so the queue cannot be flooded.
const REASONS = ['inappropriate', 'spam', 'harassment', 'unsafe', 'other'];
const REPORTS_PER_HOUR = 10;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));

    const reason = REASONS.includes(String(body?.reason || '')) ? String(body.reason) : 'other';
    const detail = redactedExcerpt(clampText(body?.detail, 600), 600);
    const excerpt = redactedExcerpt(clampText(body?.excerpt, 600), 600);
    const conversationRef = clampText(body?.conversation_ref, 80);
    const username = String(body?.username || '').trim().replace(/^@/, '').toLowerCase().slice(0, 40);
    if (!detail && !excerpt) {
      return Response.json({ error: 'Tell us what was wrong.' }, { status: 400 });
    }

    await ensureAiConfig(base44);
    const ipHash = await hashVisitor(clientIp(req), AI_ORG);
    if (ipHash) {
      const recent = await countUsage(base44, {
        visitor_ip_hash: ipHash,
        feature: 'moderation',
        created_date: { $gte: new Date(Date.now() - 3600000).toISOString() },
      });
      if (recent >= REPORTS_PER_HOUR) {
        return Response.json({ error: 'Too many reports from this connection. Try again later.' }, { status: 429 });
      }
    }

    const profile = username ? await findProfileByUsername(base44, username) : null;
    const reporter = await base44.auth.me().catch(() => null);

    await base44.asServiceRole.entities.AiModerationFlag.create({
      organization_id: AI_ORG,
      source: 'visitor_report',
      reporter_user_id: reporter?.id || '',
      owner_user_id: profile?.created_by_id || '',
      profile_id: profile?.id || '',
      profile_username: profile?.username || username,
      feature: clampText(body?.feature, 60) || 'receptionist',
      reason,
      detail,
      excerpt,
      conversation_ref: conversationRef,
      status: 'open',
      action_taken: 'none',
    });

    // Keep the member's flag counters honest for the admin console.
    if (profile?.created_by_id) {
      const { state } = await loadMemberState(base44, profile.created_by_id);
      await saveMemberState(base44, profile.created_by_id, {
        open_flags: Number(state.open_flags || 0) + 1,
        total_flags: Number(state.total_flags || 0) + 1,
        last_flag_at: new Date().toISOString(),
      }).catch(() => null);
    }

    await recordUsage(base44, {
      user_id: profile?.created_by_id || '',
      profile_id: profile?.id || '',
      feature: 'moderation',
      source: reporter ? 'member' : 'visitor',
      status: 'completed',
      visitor_ip_hash: ipHash,
    });

    return Response.json({ ok: true, reviewed_by_human: true });
  } catch (error) {
    return Response.json({ error: 'We could not file that report.' }, { status: 500 });
  }
}