import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  ORGANIZATION_ID, COMPETITION_KEY, canJudge, parseJson, normalizeTo100,
  computeCombinedScore, DEFAULT_JUDGING_CRITERIA, audit,
} from '../../shared/competition.ts';

// Judge scoring. Only authorized judges can submit. Conflict-of-interest
// declaration is required. Recusal is supported. Recomputes the entry's
// normalized judge total + combined score.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const roundId = String(body.round_id || '');
    const entryId = String(body.entry_id || '');
    const scores = body.scores && typeof body.scores === 'object' ? body.scores : {};
    const conflictDeclared = !!body.conflict_of_interest_declared;
    const conflictDetail = String(body.conflict_detail || '').slice(0, 300);
    const recused = !!body.recused;

    const judgeRes = await base44.asServiceRole.entities.CompetitionJudge.filter(
      { organization_id: ORGANIZATION_ID, judge_user_id: user.id, status: 'active' },
      { limit: 10 }
    );
    const judgeRecords = judgeRes.items || [];
    if (judgeRecords.length === 0) {
      return Response.json({ error: 'You are not an authorized judge.' }, { status: 403 });
    }

    const roundRes = await base44.asServiceRole.entities.CompetitionRound.filter(
      { organization_id: ORGANIZATION_ID, id: roundId }, { limit: 1 }
    );
    const round = roundRes.items && roundRes.items[0];
    if (!round) return Response.json({ error: 'Round not found.' }, { status: 404 });

    // Scope check: round-scoped judges must match; state-scoped must match state.
    const scoped = judgeRecords.find((j) => {
      if (j.scope_type === 'global') return true;
      if (j.scope_type === 'round') return j.scope_round_id === roundId;
      if (j.scope_type === 'state') return j.scope_state_code === round.state_code;
      return false;
    });
    if (!scoped) return Response.json({ error: 'You are not authorized to judge this round.' }, { status: 403 });

    const configRes = await base44.asServiceRole.entities.CompetitionConfig.filter(
      { organization_id: ORGANIZATION_ID, config_key: COMPETITION_KEY }, { limit: 1 }
    );
    const config = configRes.items && configRes.items[0] || {};
    if (!canJudge(round, config)) {
      return Response.json({ error: 'Judging is not open for this round.' }, { status: 403 });
    }

    const entryRes = await base44.asServiceRole.entities.CompetitionEntry.filter(
      { organization_id: ORGANIZATION_ID, id: entryId }, { limit: 1 }
    );
    const entry = entryRes.items && entryRes.items[0];
    if (!entry || entry.round_id !== roundId) {
      return Response.json({ error: 'Entry not found.' }, { status: 404 });
    }

    // Conflict-of-interest: declaring a conflict records a recusal, not a score.
    if (conflictDeclared || recused) {
      const existingRes = await base44.asServiceRole.entities.JudgeScore.filter(
        { organization_id: ORGANIZATION_ID, round_id: roundId, entry_id: entryId, created_by_id: user.id },
        { limit: 1 }
      );
      const existing = existingRes.items && existingRes.items[0];
      const payload = {
        criterion_scores: '{}',
        total_normalized: 0,
        conflict_of_interest_declared: true,
        conflict_detail: conflictDetail,
        recused: true,
        status: 'submitted',
        submitted_at: new Date().toISOString(),
      };
      if (existing) {
        await base44.asServiceRole.entities.JudgeScore.update(existing.id, payload);
      } else {
        await base44.entities.JudgeScore.create({
          organization_id: ORGANIZATION_ID,
          round_id: roundId,
          entry_id: entryId,
          judge_user_id: user.id,
          ...payload,
        });
      }
      await audit(base44, 'judge.recuse', 'success', `entry=${entryId}`, { actor_user_id: user.id, actor_role: 'judge', target_type: 'entry', target_id: entryId });
      return Response.json({ ok: true, recused: true });
    }

    const criteria = parseJson(round.judging_criteria, DEFAULT_JUDGING_CRITERIA);
    let weighted = 0;
    const stored: any = {};
    for (const c of criteria) {
      const raw = Number(scores[c.key]);
      if (Number.isNaN(raw)) return Response.json({ error: `Missing score for ${c.label}.` }, { status: 400 });
      const norm = normalizeTo100(raw, c.max || 100);
      stored[c.key] = norm;
      weighted += norm * (c.weight || 0);
    }
    const totalNormalized = Math.round(weighted);

    const existingRes = await base44.asServiceRole.entities.JudgeScore.filter(
      { organization_id: ORGANIZATION_ID, round_id: roundId, entry_id: entryId, created_by_id: user.id },
      { limit: 1 }
    );
    const existing = existingRes.items && existingRes.items[0];
    const payload = {
      criterion_scores: JSON.stringify(stored),
      total_normalized: totalNormalized,
      conflict_of_interest_declared: false,
      recused: false,
      status: 'submitted',
      submitted_at: new Date().toISOString(),
    };
    if (existing) {
      await base44.asServiceRole.entities.JudgeScore.update(existing.id, payload);
    } else {
      await base44.entities.JudgeScore.create({
        organization_id: ORGANIZATION_ID,
        round_id: roundId,
        entry_id: entryId,
        judge_user_id: user.id,
        ...payload,
      });
    }

    // Recompute entry judge total = average of non-recused submitted judge totals.
    const allScoresRes = await base44.asServiceRole.entities.JudgeScore.filter(
      { organization_id: ORGANIZATION_ID, round_id: roundId, entry_id: entryId, status: 'submitted', recused: false },
      { limit: 50 }
    );
    const allScores = allScoresRes.items || [];
    const judgeTotal = allScores.length
      ? Math.round(allScores.reduce((s, j) => s + (j.total_normalized || 0), 0) / allScores.length)
      : 0;

    const weights = parseJson(round.scoring_weights, { public_vote: 0.5, judge: 0.5 });
    // Public vote normalized against the round's top vote count (so votes and judge scores are comparable 0-100).
    const topVotesRes = await base44.asServiceRole.entities.CompetitionEntry.filter(
      { organization_id: ORGANIZATION_ID, round_id: roundId, status: 'approved' },
      { limit: 1, sort: '-public_vote_count' }
    );
    const topVotes = (topVotesRes.items && topVotesRes.items[0] && topVotesRes.items[0].public_vote_count) || 0;
    const publicNorm = normalizeTo100(entry.public_vote_count || 0, topVotes || 1);
    const combined = computeCombinedScore(publicNorm, judgeTotal, weights);

    await base44.asServiceRole.entities.CompetitionEntry.update(entry.id, {
      judge_score_total: judgeTotal,
      combined_score: combined,
    });

    await audit(base44, 'judge.score', 'success', `entry=${entryId} total=${totalNormalized}`, { actor_user_id: user.id, actor_role: 'judge', target_type: 'entry', target_id: entryId });
    return Response.json({ ok: true, total_normalized: totalNormalized, combined_score: combined });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}