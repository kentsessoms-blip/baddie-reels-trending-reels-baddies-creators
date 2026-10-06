import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  ORGANIZATION_ID, COMPETITION_KEY, parseJson, normalizeTo100,
  computeCombinedScore, DEFAULT_SCORING_WEIGHTS, DEFAULT_JUDGING_CRITERIA,
  DEFAULT_TIE_BREAKER, DEFAULT_CITY_ADVANCEMENT_RULE, audit,
} from '../../shared/competition.ts';

// Admin-only competition management. All actions require role === 'admin'.
// actions: config.get | config.update | round.create | round.update |
// round.setLaunch | judge.assign | judge.revoke | appeal.resolve |
// entry.disqualify | entry.advance | results.recompute | audit.list | judges.list | appeals.list
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const action = body.action || 'config.get';
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Authentication required' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Admin only' }, { status: 403 });

    const cfg = async () => {
      const res = await base44.asServiceRole.entities.CompetitionConfig.filter(
        { organization_id: ORGANIZATION_ID, config_key: COMPETITION_KEY }, { limit: 1 }
      );
      return res.items && res.items[0];
    };
    const ensureConfig = async () => {
      let c = await cfg();
      if (!c) {
        c = await base44.asServiceRole.entities.CompetitionConfig.create({
          organization_id: ORGANIZATION_ID,
          config_key: COMPETITION_KEY,
          competition_enabled: false,
          launch_authorized: false,
          default_scoring_weights: JSON.stringify(DEFAULT_SCORING_WEIGHTS),
          default_judging_criteria: JSON.stringify(DEFAULT_JUDGING_CRITERIA),
          default_tie_breaker: JSON.stringify(DEFAULT_TIE_BREAKER),
        });
      }
      return c;
    };

    if (action === 'config.get') {
      const c = await ensureConfig();
      const roundsRes = await base44.asServiceRole.entities.CompetitionRound.filter(
        { organization_id: ORGANIZATION_ID, competition_key: COMPETITION_KEY },
        { limit: 100, sort: '-created_date' }
      );
      return Response.json({ config: c, rounds: roundsRes.items || [] });
    }

    if (action === 'config.update') {
      const c = await ensureConfig();
      const update: any = { updated_by: user.id };
      if (typeof body.competition_enabled === 'boolean') update.competition_enabled = body.competition_enabled;
      if (typeof body.public_status_message === 'string') update.public_status_message = String(body.public_status_message).slice(0, 300);
      if (typeof body.phone_verification_provider === 'string') update.phone_verification_provider = body.phone_verification_provider;
      if (typeof body.test_mode === 'boolean') update.test_mode = body.test_mode;
      if (typeof body.telnyx_configured === 'boolean') update.telnyx_configured = body.telnyx_configured;
      if (typeof body.legal_review_status === 'string') update.legal_review_status = body.legal_review_status;
      if (typeof body.legal_review_evidence === 'string') update.legal_review_evidence = String(body.legal_review_evidence).slice(0, 2000);
      // Launch authorization is a separate explicit action; never set here.
      // Paid-entry gating is never enabled by this function.
      await base44.asServiceRole.entities.CompetitionConfig.update(c.id, update);
      await audit(base44, 'config.update', 'success', Object.keys(update).join(','), { actor_user_id: user.id, actor_role: 'admin', target_type: 'config', target_id: c.id });
      return Response.json({ ok: true, config: await cfg() });
    }

    if (action === 'round.create') {
      const roundKey = String(body.round_key || '');
      if (!roundKey) return Response.json({ error: 'round_key required' }, { status: 400 });
      const dup = await base44.asServiceRole.entities.CompetitionRound.filter(
        { organization_id: ORGANIZATION_ID, round_key: roundKey }, { limit: 1 }
      );
      if (dup.items && dup.items[0]) return Response.json({ error: 'round_key already exists' }, { status: 409 });
      const round = await base44.asServiceRole.entities.CompetitionRound.create({
        organization_id: ORGANIZATION_ID,
        round_key: roundKey,
        competition_key: COMPETITION_KEY,
        round_type: body.round_type || 'city',
        parent_round_id: body.parent_round_id || '',
        state_code: body.state_code || '',
        state_name: body.state_name || '',
        city_key: body.city_key || '',
        city_name: body.city_name || '',
        title: String(body.title || ''),
        status: 'draft',
        entry_starts_at: body.entry_starts_at || '',
        entry_ends_at: body.entry_ends_at || '',
        voting_starts_at: body.voting_starts_at || '',
        voting_ends_at: body.voting_ends_at || '',
        judging_starts_at: body.judging_starts_at || '',
        judging_ends_at: body.judging_ends_at || '',
        advancement_count: Number(body.advancement_count) || 0,
        eligibility_min_age: Number(body.eligibility_min_age) || 18,
        eligibility_require_phone_verified: body.eligibility_require_phone_verified !== false,
        one_ballot_per_identity: body.one_ballot_per_identity !== false,
        public_vote_enabled: false,
        judge_scoring_enabled: false,
        awards_enabled: false,
        scoring_weights: JSON.stringify(DEFAULT_SCORING_WEIGHTS),
        judging_criteria: JSON.stringify(DEFAULT_JUDGING_CRITERIA),
        tie_breaker: JSON.stringify(DEFAULT_TIE_BREAKER),
        city_advancement_rule: DEFAULT_CITY_ADVANCEMENT_RULE,
        legal_review_status: 'none',
        launch_authorized: false,
        updated_by: user.id,
      });
      await audit(base44, 'round.create', 'success', `round=${roundKey} type=${body.round_type}`, { actor_user_id: user.id, actor_role: 'admin', target_type: 'round', target_id: round.id });
      return Response.json({ round });
    }

    if (action === 'round.update') {
      const roundId = String(body.round_id || '');
      const res = await base44.asServiceRole.entities.CompetitionRound.filter(
        { organization_id: ORGANIZATION_ID, id: roundId }, { limit: 1 }
      );
      const round = res.items && res.items[0];
      if (!round) return Response.json({ error: 'Round not found' }, { status: 404 });
      const update: any = { updated_by: user.id };
      for (const k of ['title', 'state_code', 'state_name', 'city_key', 'city_name', 'status',
        'entry_starts_at', 'entry_ends_at', 'voting_starts_at', 'voting_ends_at',
        'judging_starts_at', 'judging_ends_at', 'parent_round_id', 'city_advancement_rule',
        'legal_review_evidence']) {
        if (body[k] !== undefined) update[k] = body[k];
      }
      for (const k of ['advancement_count', 'eligibility_min_age']) {
        if (body[k] !== undefined) update[k] = Number(body[k]);
      }
      for (const k of ['public_vote_enabled', 'judge_scoring_enabled', 'awards_enabled',
        'eligibility_require_phone_verified', 'one_ballot_per_identity']) {
        if (typeof body[k] === 'boolean') update[k] = body[k];
      }
      if (typeof body.scoring_weights === 'object') update.scoring_weights = JSON.stringify(body.scoring_weights);
      if (typeof body.judging_criteria === 'object') update.judging_criteria = JSON.stringify(body.judging_criteria);
      if (Array.isArray(body.tie_breaker)) update.tie_breaker = JSON.stringify(body.tie_breaker);
      if (typeof body.legal_review_status === 'string') update.legal_review_status = body.legal_review_status;
      // launch_authorized is only changed via round.setLaunch.
      await base44.asServiceRole.entities.CompetitionRound.update(round.id, update);
      await audit(base44, 'round.update', 'success', `round=${round.id}`, { actor_user_id: user.id, actor_role: 'admin', target_type: 'round', target_id: round.id });
      return Response.json({ ok: true });
    }

    if (action === 'round.setLaunch') {
      const roundId = String(body.round_id || '');
      const authorize = !!body.authorize;
      const res = await base44.asServiceRole.entities.CompetitionRound.filter(
        { organization_id: ORGANIZATION_ID, id: roundId }, { limit: 1 }
      );
      const round = res.items && res.items[0];
      if (!round) return Response.json({ error: 'Round not found' }, { status: 404 });
      const c = await ensureConfig();
      if (authorize && (!c.competition_enabled || !c.launch_authorized || c.legal_review_status !== 'complete')) {
        return Response.json({ error: 'Cannot authorize launch until competition is enabled, launch is authorized, and legal review is complete.' }, { status: 403 });
      }
      const update: any = {
        launch_authorized: authorize,
        launch_authorized_by: authorize ? user.id : '',
        launch_authorized_at: authorize ? new Date().toISOString() : '',
      };
      await base44.asServiceRole.entities.CompetitionRound.update(round.id, update);
      await audit(base44, 'round.setLaunch', 'success', `round=${round.id} authorize=${authorize}`, { actor_user_id: user.id, actor_role: 'admin', target_type: 'round', target_id: round.id });
      return Response.json({ ok: true });
    }

    if (action === 'judges.list') {
      const res = await base44.asServiceRole.entities.CompetitionJudge.filter(
        { organization_id: ORGANIZATION_ID }, { limit: 100, sort: '-created_date' }
      );
      return Response.json({ judges: res.items || [] });
    }

    if (action === 'judge.assign') {
      const judgeUserId = String(body.judge_user_id || '');
      const judgeEmail = String(body.judge_email || '');
      if (!judgeUserId) return Response.json({ error: 'judge_user_id required' }, { status: 400 });
      const existing = await base44.asServiceRole.entities.CompetitionJudge.filter(
        { organization_id: ORGANIZATION_ID, judge_user_id: judgeUserId }, { limit: 5 }
      );
      const rec = (existing.items || []).find((j) => j.status === 'active');
      if (rec) return Response.json({ judge: rec });
      const judge = await base44.asServiceRole.entities.CompetitionJudge.create({
        organization_id: ORGANIZATION_ID,
        judge_user_id: judgeUserId,
        judge_email: judgeEmail,
        scope_type: body.scope_type || 'global',
        scope_state_code: body.scope_state_code || '',
        scope_round_id: body.scope_round_id || '',
        status: 'active',
        assigned_by: user.id,
        assigned_at: new Date().toISOString(),
      });
      await audit(base44, 'judge.assign', 'success', `judge=${judgeUserId}`, { actor_user_id: user.id, actor_role: 'admin', target_type: 'judge', target_id: judge.id });
      return Response.json({ judge });
    }

    if (action === 'judge.revoke') {
      const judgeId = String(body.judge_id || '');
      await base44.asServiceRole.entities.CompetitionJudge.update(judgeId, { status: 'revoked' });
      await audit(base44, 'judge.revoke', 'success', `judge=${judgeId}`, { actor_user_id: user.id, actor_role: 'admin', target_type: 'judge', target_id: judgeId });
      return Response.json({ ok: true });
    }

    if (action === 'appeals.list') {
      const res = await base44.asServiceRole.entities.CompetitionAppeal.filter(
        { organization_id: ORGANIZATION_ID }, { limit: 100, sort: '-created_date' }
      );
      return Response.json({ appeals: res.items || [] });
    }

    if (action === 'appeal.resolve') {
      const appealId = String(body.appeal_id || '');
      const status = String(body.status || '');
      if (!['under_review', 'resolved_uphold', 'resolved_overturn', 'rejected'].includes(status)) {
        return Response.json({ error: 'Invalid appeal status' }, { status: 400 });
      }
      await base44.asServiceRole.entities.CompetitionAppeal.update(appealId, {
        status,
        resolution_note: String(body.resolution_note || '').slice(0, 1000),
        resolved_by: user.id,
        resolved_at: new Date().toISOString(),
      });
      // If overturning a flagged ballot, reinstate it (never silently delete).
      if (status === 'resolved_overturn' && body.ballot_id) {
        await base44.asServiceRole.entities.CompetitionBallot.update(body.ballot_id, { status: 'valid', reviewed: true, reviewed_by: user.id, reviewed_at: new Date().toISOString() });
      }
      await audit(base44, 'appeal.resolve', 'success', `appeal=${appealId} status=${status}`, { actor_user_id: user.id, actor_role: 'admin', target_type: 'appeal', target_id: appealId });
      return Response.json({ ok: true });
    }

    if (action === 'entry.disqualify') {
      const entryId = String(body.entry_id || '');
      const reason = String(body.reason || '').slice(0, 300);
      await base44.asServiceRole.entities.CompetitionEntry.update(entryId, {
        status: 'disqualified',
        disqualified_reason: reason,
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
      });
      await audit(base44, 'entry.disqualify', 'success', `entry=${entryId}`, { actor_user_id: user.id, actor_role: 'admin', target_type: 'entry', target_id: entryId });
      return Response.json({ ok: true });
    }

    if (action === 'entry.advance') {
      const roundId = String(body.round_id || '');
      const entryIds = Array.isArray(body.entry_ids) ? body.entry_ids : [];
      for (const id of entryIds) {
        await base44.asServiceRole.entities.CompetitionEntry.update(id, { advanced: true });
      }
      await audit(base44, 'entry.advance', 'success', `round=${roundId} count=${entryIds.length}`, { actor_user_id: user.id, actor_role: 'admin', target_type: 'round', target_id: roundId });
      return Response.json({ ok: true, advanced: entryIds.length });
    }

    if (action === 'results.recompute') {
      const roundId = String(body.round_id || '');
      const roundRes = await base44.asServiceRole.entities.CompetitionRound.filter(
        { organization_id: ORGANIZATION_ID, id: roundId }, { limit: 1 }
      );
      const round = roundRes.items && roundRes.items[0];
      if (!round) return Response.json({ error: 'Round not found' }, { status: 404 });
      const weights = parseJson(round.scoring_weights, DEFAULT_SCORING_WEIGHTS);
      const entriesRes = await base44.asServiceRole.entities.CompetitionEntry.filter(
        { organization_id: ORGANIZATION_ID, round_id: roundId, status: 'approved' },
        { limit: 500 }
      );
      const entries = entriesRes.items || [];
      const topVotes = entries.reduce((m, e) => Math.max(m, e.public_vote_count || 0), 0) || 1;
      for (const e of entries) {
        const scoresRes = await base44.asServiceRole.entities.JudgeScore.filter(
          { organization_id: ORGANIZATION_ID, round_id: roundId, entry_id: e.id, status: 'submitted', recused: false },
          { limit: 50 }
        );
        const js = scoresRes.items || [];
        const judgeTotal = js.length ? Math.round(js.reduce((s, j) => s + (j.total_normalized || 0), 0) / js.length) : 0;
        const publicNorm = normalizeTo100(e.public_vote_count || 0, topVotes);
        const combined = computeCombinedScore(publicNorm, judgeTotal, weights);
        await base44.asServiceRole.entities.CompetitionEntry.update(e.id, { judge_score_total: judgeTotal, combined_score: combined });
      }
      await audit(base44, 'results.recompute', 'success', `round=${roundId} entries=${entries.length}`, { actor_user_id: user.id, actor_role: 'admin', target_type: 'round', target_id: roundId });
      return Response.json({ ok: true, recomputed: entries.length });
    }

    if (action === 'audit.list') {
      const res = await base44.asServiceRole.entities.CompetitionAuditEvent.filter(
        { organization_id: ORGANIZATION_ID }, { limit: Number(body.limit) || 100, sort: '-created_date' }
      );
      return Response.json({ events: res.items || [] });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}