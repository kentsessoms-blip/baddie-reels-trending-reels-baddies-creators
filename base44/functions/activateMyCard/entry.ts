import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { safeCard } from '../../shared/claimPin.ts';
import { ORG_ID, ACTIVATION_DENIAL_LIMIT, cardOrgStrict, normalizeUsername, findOwnedProfile, verifiedAssignment, recentDenials, logCardEvent } from '../../shared/cardActivation.ts';
import { setPrimaryCard } from '../../shared/memberIdentity.ts';

// Username-only activation for a card already pre-assigned to the caller's
// account through a verified order or authorized provisioning. The username
// only selects which OWNED profile the card opens; it never proves ownership.
// Activation changes the card's server-side destination, never the chip.
const NOT_ASSIGNED = "This card isn't linked to your account. If you bought it, contact support with your order details.";

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Sign in to activate your BaddieTap.', code: 'auth_required' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const cardCode = String(body.card_code || '').trim().toUpperCase();
    const username = normalizeUsername(body.username);
    if (!/^[A-Z0-9]{6,24}$/.test(cardCode)) return Response.json({ error: 'That card link is not valid.', code: 'invalid_card' }, { status: 400 });
    if (!/^[a-z0-9_]{2,30}$/.test(username)) return Response.json({ error: 'Enter your BaddieLink username (letters, numbers or underscores).', code: 'invalid_username' }, { status: 400 });

    const sr = base44.asServiceRole;
    if ((await recentDenials(sr, user.id)) >= ACTIVATION_DENIAL_LIMIT) {
      return Response.json({ error: 'Too many unsuccessful attempts. Wait 15 minutes, then try again or contact support.', code: 'rate_limited' }, { status: 429 });
    }

    const matches = await sr.entities.NfcCard.filter({ card_code: cardCode });
    const card = matches.length === 1 ? matches[0] : null;
    const deny = async (reason, error, status, code) => {
      await logCardEvent(sr, { card, cardCode, actorId: user.id, action: 'activate', outcome: 'denied', detail: reason });
      return Response.json({ error, code }, { status });
    };

    // Same answer for unknown, other-organization and other-account cards, so a
    // public card link reveals nothing about ownership and can't be taken over.
    if (!card) return deny('unknown_card', NOT_ASSIGNED, 403, 'not_assigned');
    if (!cardOrgStrict(card)) return deny('wrong_organization', NOT_ASSIGNED, 403, 'not_assigned');
    if (card.owner_id !== user.id) return deny('not_owner', NOT_ASSIGNED, 403, 'not_assigned');
    if (card.status === 'lost' || card.status === 'replaced') return deny('card_retired', 'This card was reported lost or replaced. Use your replacement card, or contact support.', 409, 'retired');

    const profile = await findOwnedProfile(sr, user.id, username);
    if (!profile) return deny('username_not_owned', `We couldn't find @${username} on your account. Choose one of your own BaddieLink usernames.`, 404, 'username_not_found');

    // Duplicate submission or already-activated card.
    if (card.status === 'active' && card.assigned_profile_id) {
      if (card.assigned_profile_id === profile.id) return Response.json({ card: safeCard(card), username: profile.username, already_active: true });
      return Response.json({ error: `This card is already active on @${card.assigned_username}. Change where it opens from My Cards.`, code: 'already_active', current_username: card.assigned_username }, { status: 409 });
    }
    if (card.status === 'disabled') return Response.json({ error: 'This card is paused. Reactivate it from My Cards.', code: 'paused' }, { status: 409 });
    if (card.status !== 'pending') return deny('not_awaiting_activation', NOT_ASSIGNED, 403, 'not_assigned');
    if (!(await verifiedAssignment(sr, card, user.id))) {
      return deny('assignment_unverified', "This card's purchase hasn't been verified on your account yet. Contact support and we'll finish linking it.", 403, 'unverified');
    }

    // Re-read right before writing so a request that already finished is
    // honoured instead of overwritten.
    const latest = await sr.entities.NfcCard.get(card.id);
    if (latest.owner_id !== user.id) return deny('owner_changed', NOT_ASSIGNED, 403, 'not_assigned');
    if (latest.status === 'active' && latest.assigned_profile_id === profile.id) {
      try { await setPrimaryCard(sr, user.id, latest.id, profile.id); } catch { /* non-fatal */ }
      return Response.json({ card: safeCard(latest), username: profile.username, already_active: true });
    }
    if (latest.status !== 'pending') return Response.json({ error: 'This card changed while you were activating it. Refresh and try again.', code: 'conflict' }, { status: 409 });

    const change = await sr.entities.NfcCard.updateMany({ id: card.id, owner_id: user.id, status: 'pending' }, { $set: {
      assigned_profile_id: profile.id,
      assigned_username: profile.username,
      status: 'active',
      claimed: true,
      activated_date: latest.activated_date || new Date().toISOString(),
      claim_pin: null,
      pin_attempts: 0,
      pin_locked_until: null,
    } });
    if (change?.updated !== 1) return Response.json({ error: 'Device changed. Refresh and try again.', code: 'conflict' }, { status: 409 });
    const updated = await sr.entities.NfcCard.get(card.id);
    if (updated.owner_id !== user.id || updated.status !== 'active') return Response.json({ error: 'Device changed. Refresh and try again.', code: 'conflict' }, { status: 409 });
    await logCardEvent(sr, { card: updated, actorId: user.id, action: 'activate', outcome: 'success', detail: `profile:${profile.id}` });
    try { await setPrimaryCard(sr, user.id, updated.id, profile.id); } catch { /* non-fatal */ }
    return Response.json({ card: safeCard(updated), username: profile.username, activated: true });
  } catch (error) {
    return Response.json({ error: 'Unable to activate this card right now. Please try again.' }, { status: 500 });
  }
}