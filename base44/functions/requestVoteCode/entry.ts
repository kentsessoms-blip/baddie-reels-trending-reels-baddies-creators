import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import {
  ORGANIZATION_ID, COMPETITION_KEY, canVote, normalizePhone, sha256Hex,
  generate6DigitCode, audit,
} from '../../shared/competition.ts';

// Step 1 of voting: request a 6-digit phone verification code.
// No SMS is sent in this build. provider "none" => voting unavailable.
// provider "test" + config.test_mode => code is returned to the caller for QA only.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const roundId = String(body.round_id || '');
    if (!/^[0-9a-f]{24}$/i.test(roundId)) {
      return Response.json({ error: 'Round not found.' }, { status: 404 });
    }
    const phone = normalizePhone(String(body.phone || ''));
    if (phone.length < 10) return Response.json({ error: 'A valid phone number is required.' }, { status: 400 });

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

    const provider = config.phone_verification_provider || 'none';
    if (provider === 'none' || (provider === 'telnyx' && !config.telnyx_configured)) {
      return Response.json({
        error: 'Phone verification is not configured yet. Voting is unavailable until a provider is set up.',
        provider,
      }, { status: 503 });
    }

    const code = generate6DigitCode();
    const salt = String(user.id) + ':' + roundId;
    const codeHash = await sha256Hex(salt + ':' + code);
    const phoneHash = await sha256Hex('phone:' + phone);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    // Invalidate previous pending verifications for this voter+round.
    const prevRes = await base44.asServiceRole.entities.VoteVerification.filter(
      { organization_id: ORGANIZATION_ID, round_id: roundId, created_by_id: user.id, status: 'pending' },
      { limit: 20 }
    );
    for (const v of prevRes.items || []) {
      await base44.asServiceRole.entities.VoteVerification.update(v.id, { status: 'expired' });
    }

    const record = await base44.entities.VoteVerification.create({
      organization_id: ORGANIZATION_ID,
      round_id: roundId,
      voter_user_id: user.id,
      phone_number_hash: phoneHash,
      code_hash: codeHash,
      status: 'pending',
      expires_at: expiresAt,
      test_code_plain: provider === 'test' && config.test_mode ? code : '',
    });

    await audit(base44, 'vote.code_request', 'success', `round=${roundId} provider=${provider}`, { actor_user_id: user.id, actor_role: 'member', target_type: 'round', target_id: roundId });

    // Only return the plain code in explicit test mode. Never in production.
    const returnCode = provider === 'test' && config.test_mode ? code : null;
    return Response.json({ ok: true, verification_id: record.id, provider, expires_at: expiresAt, test_code: returnCode });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}