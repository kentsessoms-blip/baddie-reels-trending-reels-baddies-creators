import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  ORGANIZATION_ID, COMPETITION_KEY, canVote, dedupeKey, sha256Hex, audit,
} from '../../shared/competition.ts';

// Step 2 of voting: verify the phone code and cast a ballot.
// Enforces auth, verified identity, round window, one-ballot-per-identity,
// idempotency, and organization/round scoping. Flagged ballots are never
// silently treated as valid or irreversibly deleted.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const roundId = String(body.round_id || '');
    const entryId = String(body.entry_id || '');
    if (!/^[0-9a-f]{24}$/i.test(roundId) || !/^[0-9a-f]{24}$/i.test(entryId)) {
      return Response.json({ error: 'Round or entry not found.' }, { status: 404 });
    }
    const code = String(body.code || '').trim();
    const idempotencyKey = String(body.idempotency_key || '').slice(0, 80);
    const source = String(body.source || 'web').slice(0, 60);

    if (!code || code.length !== 6) return Response.json({ error: 'Enter the 6-digit code.' }, { status: 400 });

    const roundRes = await base44.asServiceRole.entities.CompetitionRound.filter(
      { organization_id: ORGANIZATION_ID, id: roundId }, { limit: 1 }
    );
    const round = roundRes.items && roundRes.items[0];
    if (!round) return Response.json({ error: 'Round not found.' }, { status: 404 });

    const configRes = await base44.asServiceRole.entities.CompetitionConfig.filter(
      { organization_id: ORGANIZATION_ID, config_key: COMPETITION_KEY }, { limit: 1 }
    );
    const config = configRes.items && configRes.items[0] || {};
    if (!canVote(round, config)) {
      return Response.json({ error: 'Voting is not open for this round.' }, { status: 403 });
    }
    if (round.eligibility_require_premium && !config.paid_entry_gating_enabled) {
      // Draft guard: premium-required rounds are not active until legal review.
      return Response.json({ error: 'Voting is free; this round is not active.' }, { status: 403 });
    }

    const entryRes = await base44.asServiceRole.entities.CompetitionEntry.filter(
      { organization_id: ORGANIZATION_ID, id: entryId }, { limit: 1 }
    );
    const entry = entryRes.items && entryRes.items[0];
    if (!entry || entry.round_id !== roundId) {
      return Response.json({ error: 'Entry not found.' }, { status: 404 });
    }
    if (entry.status !== 'approved') {
      return Response.json({ error: 'This entry is not eligible for votes.' }, { status: 403 });
    }
    if (!entry.competition_consent) {
      return Response.json({ error: 'This entrant has not consented to public voting.' }, { status: 403 });
    }
    // Self-vote guard.
    if (entry.created_by_id === user.id) {
      return Response.json({ error: 'You cannot vote for your own entry.' }, { status: 400 });
    }

    // Idempotency: a retried send with the same key returns the stored ballot.
    if (idempotencyKey) {
      const idemRes = await base44.asServiceRole.entities.CompetitionBallot.filter(
        { organization_id: ORGANIZATION_ID, round_id: roundId, voter_user_id: user.id, idempotency_key: idempotencyKey },
        { limit: 1 }
      );
      const idem = idemRes.items && idemRes.items[0];
      if (idem) return Response.json({ ballot: idem, idempotent: true });
    }

    // One ballot per verified identity per round (draft default).
    if (round.one_ballot_per_identity !== false) {
      const dupRes = await base44.asServiceRole.entities.CompetitionBallot.filter(
        { organization_id: ORGANIZATION_ID, round_id: roundId, voter_user_id: user.id },
        { limit: 5 }
      );
      const prior = (dupRes.items || []).find((b) => b.status === 'valid' || b.status === 'flagged');
      if (prior) {
        return Response.json({ error: 'You have already voted in this round.', ballot_id: prior.id }, { status: 409 });
      }
    }

    // Verify the phone code.
    const verRes = await base44.asServiceRole.entities.VoteVerification.filter(
      { organization_id: ORGANIZATION_ID, round_id: roundId, created_by_id: user.id, status: 'pending' },
      { limit: 5, sort: '-created_date' }
    );
    const ver = verRes.items && verRes.items[0];
    if (!ver) return Response.json({ error: 'No pending verification. Request a code first.' }, { status: 400 });
    if (ver.expires_at && Date.now() > Date.parse(ver.expires_at)) {
      await base44.asServiceRole.entities.VoteVerification.update(ver.id, { status: 'expired' });
      return Response.json({ error: 'Code expired. Request a new code.' }, { status: 400 });
    }
    const salt = String(user.id) + ':' + roundId;
    const candidateHash = await sha256Hex(salt + ':' + code);
    if (candidateHash !== ver.code_hash) {
      const attempts = (ver.attempts || 0) + 1;
      if (attempts >= 5) {
        await base44.asServiceRole.entities.VoteVerification.update(ver.id, { status: 'failed', attempts });
        return Response.json({ error: 'Too many attempts. Request a new code.' }, { status: 429 });
      }
      await base44.asServiceRole.entities.VoteVerification.update(ver.id, { attempts });
      return Response.json({ error: 'Incorrect code.' }, { status: 400 });
    }
    await base44.asServiceRole.entities.VoteVerification.update(ver.id, { status: 'verified', verified_at: new Date().toISOString() });

    const ipHash = req.headers.get('x-forwarded-for')
      ? await sha256Hex('ip:' + String(req.headers.get('x-forwarded-for')).slice(0, 64))
      : '';

    const ballot = await base44.entities.CompetitionBallot.create({
      organization_id: ORGANIZATION_ID,
      round_id: roundId,
      entry_id: entryId,
      competition_key: COMPETITION_KEY,
      voter_user_id: user.id,
      dedupe_key: dedupeKey(ORGANIZATION_ID, roundId, user.id),
      phone_verified: true,
      phone_number_hash: ver.phone_number_hash,
      status: 'valid',
      weight: 1,
      source,
      ip_hash: ipHash,
      idempotency_key: idempotencyKey || undefined,
    });

    // Increment the entry's verified vote count (server-side, atomic-ish).
    const newCount = (entry.public_vote_count || 0) + 1;
    await base44.asServiceRole.entities.CompetitionEntry.update(entry.id, { public_vote_count: newCount });

    await audit(base44, 'ballot.cast', 'success', `round=${roundId} entry=${entryId}`, { actor_user_id: user.id, actor_role: 'member', target_type: 'ballot', target_id: ballot.id });
    return Response.json({ ballot, verified: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}