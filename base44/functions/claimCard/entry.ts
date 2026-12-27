import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { pinDigest, safeCard, consumeClaimSecret } from '../../shared/claimPin.ts';
import { ORG_ID, ACTIVATION_DENIAL_LIMIT, cardOrgStrict, normalizeUsername, findOwnedProfile, recentDenials, logCardEvent } from '../../shared/cardActivation.ts';
import { setPrimaryCard } from '../../shared/memberIdentity.ts';

// Fallback for cards NOT pre-assigned to an account: requires the private
// one-time secret issued separately from the public card link.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Sign in to claim your BaddieLink.' }, { status: 401 });
    const sr = base44.asServiceRole;
    const body = await req.json();
    const code = String(body.card_code || '').trim().toUpperCase();
    const pin = String(body.pin || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{6,24}$/.test(code) || !/^[A-F0-9]{32}$/.test(pin)) return Response.json({ error: 'Check the activation secret — it is 32 letters and numbers.' }, { status: 400 });
    if ((await recentDenials(sr, user.id)) >= ACTIVATION_DENIAL_LIMIT) return Response.json({ error: 'Too many unsuccessful attempts. Wait 15 minutes, then try again or contact support.' }, { status: 429 });

    let profile = null;
    if (body.username) profile = await findOwnedProfile(sr, user.id, normalizeUsername(body.username));
    else {
      const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
      profile = body.profile_id ? profiles.find((p: any) => p.id === body.profile_id) : profiles[0];
    }
    if (!profile || profile.created_by_id !== user.id || (profile.organization_id && profile.organization_id !== ORG_ID)) return Response.json({ error: body.username ? "We couldn't find that username on your account." : 'Choose a profile you own.' }, { status: 409 });

    const cards = await sr.entities.NfcCard.filter({ card_code: code });
    const card = cards.length === 1 ? cards[0] : null;
    const invalid = async (reason) => {
      await logCardEvent(sr, { card, cardCode: code, actorId: user.id, action: 'claim_secret', outcome: 'denied', detail: reason });
      return Response.json({ error: 'This card cannot be activated with that secret.' }, { status: 403 });
    };
    if (!card || !cardOrgStrict(card) || card.owner_id || card.claimed || !card.claim_pin || !['pending','active'].includes(card.status)) return invalid('not_claimable');
    if (card.pin_locked_until && new Date(card.pin_locked_until).getTime() > Date.now()) return invalid('locked');
    const digest = await pinDigest(code, pin);
    if (digest !== card.claim_pin) {
      const attempts = (card.pin_attempts || 0) + 1;
      await sr.entities.NfcCard.updateMany({ id: card.id, claim_pin: card.claim_pin, claimed: { $ne: true } }, { $set: { pin_attempts: attempts >= 5 ? 0 : attempts, pin_locked_until: attempts >= 5 ? new Date(Date.now() + 30 * 60 * 1000).toISOString() : null } });
      return invalid('wrong_secret');
    }
    // Re-read before assignment to avoid accepting a claim after another request finished.
    const latest = await sr.entities.NfcCard.get(card.id);
    if (!cardOrgStrict(latest) || latest.owner_id || latest.claimed || !["active","pending"].includes(latest.status) || latest.claim_pin !== digest) return invalid('already_claimed');
    const now = new Date().toISOString();
    const updated = await consumeClaimSecret(sr, latest, digest, { owner_id: user.id, assigned_profile_id: profile.id, assigned_username: profile.username, status: 'active', claimed: true, claim_pin: null, pin_attempts: 0, pin_locked_until: null, activated_date: now, assignment_source: 'secret_claim', assigned_at: now });
    if (!updated) return invalid('already_claimed_or_changed');
    await logCardEvent(sr, { card: updated, actorId: user.id, action: 'claim_secret', outcome: 'success', detail: `profile:${profile.id}` });
    try { await setPrimaryCard(sr, user.id, updated.id, profile.id); } catch { /* non-fatal: reconcilePrimary self-heals on next read */ }
    return Response.json({ card: safeCard(updated), username: profile.username });
  } catch (error) { return Response.json({ error: 'Unable to claim BaddieLink right now.' }, { status: 500 }); }
}