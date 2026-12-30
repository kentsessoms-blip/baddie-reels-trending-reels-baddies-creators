import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { pinDigest } from '../../shared/claimPin.ts';
import { normalizeActivationCode, isValidActivationInput } from '../../shared/activationCode.ts';
import { cardOrgStrict, logCardEvent } from '../../shared/cardActivation.ts';
import { cardTapUrl, canonicalProfileUrl } from '../../shared/profileUrls.ts';

// Tap → phone → active. The physical card is the proof of possession, so this
// path needs no account, no password and no email verification. A card printed
// with a recipient on file was mailed to a stranger and still needs its slip
// code; a card handed over in person does not.
const digitsOnly = (value) => String(value || '').replace(/\D/g, '');

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const code = String(body.card_code || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{6,24}$/.test(code)) {
      return Response.json({ error: 'This card link is incomplete.' }, { status: 400 });
    }

    const sr = base44.asServiceRole;
    const cards = await sr.entities.NfcCard.filter({ card_code: code });
    const card = cards.length === 1 ? cards[0] : null;
    if (!card || !cardOrgStrict(card)) {
      return Response.json({ error: "This isn't a BaddieLink card." }, { status: 404 });
    }

    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));

    // Step two: the card is already active and its new owner is adding the
    // profile the card should open.
    if (body.profile_id) {
      if (!user) return Response.json({ error: 'Sign in to finish your profile.' }, { status: 401 });
      // A card activated by phone alone has no account yet: the member who just
      // created one adopts it here.
      const adoptable = !card.owner_id && card.claimed && card.assignment_source === 'contact_activation';
      if (card.owner_id !== user.id && !adoptable) return Response.json({ error: 'This card is not linked to your account.' }, { status: 403 });
      const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
      const profile = profiles.find((p) => p.id === body.profile_id);
      if (!profile) return Response.json({ error: 'Choose a profile you own.' }, { status: 409 });
      const patch: any = { assigned_profile_id: profile.id, assigned_username: profile.username };
      if (adoptable) {
        patch.owner_id = user.id;
        patch.assigned_at = new Date().toISOString();
      }
      await sr.entities.NfcCard.update(card.id, patch);
      return Response.json({
        ok: true,
        status: 'active',
        card_code: card.card_code,
        card_url: cardTapUrl(card.card_code),
        username: profile.username,
        profile_url: canonicalProfileUrl(profile.username),
      });
    }

    const phone = digitsOnly(body.phone);
    const email = String(body.email || '').trim().toLowerCase();
    if (phone.length < 7 || phone.length > 15) {
      return Response.json({ error: 'Enter a phone number with its country code.' }, { status: 400 });
    }
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return Response.json({ error: 'Check the email address.' }, { status: 400 });
    }

    if (card.claimed || card.owner_id || !['pending', 'active'].includes(card.status)) {
      return Response.json(
        { error: 'This card is already activated. Sign in to the account that owns it, or contact support.', already_active: true },
        { status: 409 },
      );
    }

    const requiresCode = Boolean(card.recipient_email || card.recipient_phone);
    const slip = normalizeActivationCode(body.slip_code);
    if (requiresCode && !slip) {
      return Response.json({ error: 'Enter the activation code from your slip.', code_required: true }, { status: 409 });
    }

    if (slip) {
      if (!isValidActivationInput(slip) || !card.claim_pin) {
        return Response.json({ error: 'Enter the 8-character code from your activation slip.' }, { status: 400 });
      }
      if (card.pin_locked_until && Date.parse(card.pin_locked_until) > Date.now()) {
        return Response.json({ error: 'Too many attempts. Wait 15 minutes, then try again.' }, { status: 429 });
      }
      const digest = await pinDigest(code, slip);
      if (digest !== card.claim_pin) {
        const attempts = (card.pin_attempts || 0) + 1;
        const locked = attempts >= 5;
        await sr.entities.NfcCard.updateMany(
          { id: card.id, claim_pin: card.claim_pin, claimed: { $ne: true } },
          { $set: { pin_attempts: locked ? 0 : attempts, pin_locked_until: locked ? new Date(Date.now() + 15 * 60 * 1000).toISOString() : null } },
        );
        await logCardEvent(sr, { card, actorId: user?.id || '', action: 'contact_activation', outcome: 'denied', detail: 'wrong_code' });
        return Response.json(
          {
            error: locked
              ? "That code didn't work. Too many attempts — wait 15 minutes, then try again."
              : "That code didn't work. Check your slip and try again.",
            locked,
          },
          { status: 403 },
        );
      }
    }

    // Attach to an existing account instead of creating a second identity: the
    // signed-in visitor owns it, otherwise the phone number captured at a
    // previous activation identifies the same member.
    let ownerId = user?.id || '';
    if (!ownerId) {
      const prior = await sr.entities.NfcCard.filter({ activated_phone: `+${phone}` });
      ownerId = prior.find((c) => c.owner_id)?.owner_id || '';
    }
    const ownedProfiles = ownerId ? await sr.entities.BaddieProfile.filter({ created_by_id: ownerId }) : [];
    const profile = ownedProfiles[0] || null;

    const now = new Date().toISOString();
    const patch: any = {
      status: 'active',
      claimed: true,
      activated_phone: `+${phone}`,
      activated_date: now,
      assigned_at: now,
      assignment_source: 'contact_activation',
      claim_pin: null,
      pin_attempts: 0,
      pin_locked_until: null,
    };
    if (email) patch.activated_email = email;
    if (ownerId) patch.owner_id = ownerId;
    if (profile) {
      patch.assigned_profile_id = profile.id;
      patch.assigned_username = profile.username;
    }

    // The predicate, not a read-then-write, decides which activation wins.
    const predicate: any = { id: card.id, claimed: { $ne: true }, status: card.status };
    if (card.claim_pin) predicate.claim_pin = card.claim_pin;
    const result = await sr.entities.NfcCard.updateMany(predicate, { $set: patch });
    if (result?.updated !== 1) {
      return Response.json({ error: 'This card was just activated by someone else.', already_active: true }, { status: 409 });
    }

    await logCardEvent(sr, {
      card: { ...card, owner_id: ownerId },
      actorId: ownerId,
      action: 'contact_activation',
      outcome: 'success',
      detail: profile ? `profile:${profile.id}` : 'no_profile_yet',
    });

    return Response.json({
      ok: true,
      status: 'active',
      card_code: card.card_code,
      card_url: cardTapUrl(card.card_code),
      attached: !!ownerId,
      username: profile?.username || '',
      profile_url: profile ? canonicalProfileUrl(profile.username) : '',
    });
  } catch (error) {
    if (error.status === 429) {
      const { headers } = error.originalError?.response ?? error.response ?? error;
      return Response.json({ error: error.message }, { status: 429, headers: { 'Retry-After': headers?.get?.('retry-after') ?? '60' } });
    }
    return Response.json({ error: 'Unable to activate this card right now.' }, { status: 500 });
  }
}