import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { pinDigest, safeCard, consumeClaimSecret } from '../../shared/claimPin.ts';
import { normalizeActivationCode, isValidActivationInput } from '../../shared/activationCode.ts';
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
    // Short 8-character Crockford codes and the legacy 32-character hex secret
    // both normalize to the exact string their digest was issued from.
    const pin = normalizeActivationCode(body.pin);
    if (!/^[A-Z0-9]{6,24}$/.test(code) || !isValidActivationInput(pin)) return Response.json({ error: 'Enter the 8-character code from your activation slip.' }, { status: 400 });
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
    if (card.batch_type !== 'free') return Response.json({ error: 'Open the card’s tap link to verify your email and activate it.' }, { status: 409 });
    if (card.pin_locked_until && new Date(card.pin_locked_until).getTime() > Date.now()) {
      await logCardEvent(sr, { card, actorId: user.id, action: 'claim_secret', outcome: 'denied', detail: 'locked' });
      return Response.json({ error: 'Too many attempts. Wait 15 minutes, then try again.' }, { status: 429 });
    }
    const digest = await pinDigest(code, pin);
    if (digest !== card.claim_pin) {
      // Five wrong codes lock this card for 15 minutes.
      const attempts = (card.pin_attempts || 0) + 1;
      const locked = attempts >= 5;
      await sr.entities.NfcCard.updateMany({ id: card.id, claim_pin: card.claim_pin, claimed: { $ne: true } }, { $set: { pin_attempts: locked ? 0 : attempts, pin_locked_until: locked ? new Date(Date.now() + 15 * 60 * 1000).toISOString() : null } });
      await logCardEvent(sr, { card, actorId: user.id, action: 'claim_secret', outcome: 'denied', detail: 'wrong_code' });
      return Response.json({
        error: locked
          ? "That code didn't work. Too many attempts — wait 15 minutes, then try again."
          : "That code didn't work. Check your slip and try again.",
        attempts_left: locked ? 0 : 5 - attempts,
        locked,
      }, { status: 403 });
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