import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { pinDigest } from '../../shared/claimPin.ts';
import { normalizeActivationCode, isValidActivationInput } from '../../shared/activationCode.ts';
import { cardOrgStrict, logCardEvent } from '../../shared/cardActivation.ts';
import { cardTapUrl, canonicalProfileUrl } from '../../shared/profileUrls.ts';
import { clientIp } from '../../shared/freeCards.ts';
import {
  PHONE_CODE_MAX_ATTEMPTS,
  PHONE_CODE_LOCK_MINUTES,
  normalizePhone,
  phoneCodeDigest,
  logPhoneVerification,
} from '../../shared/phoneVerification.ts';

// Public: checks the texted code and, only then, activates the card.
// 6 digits, 10 minutes, single use, 5 wrong attempts lock the card for 15.
// A card printed with a recipient on file was mailed to a stranger and still
// needs its slip activation code as well as the verified phone.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const sr = base44.asServiceRole;
    const body = await req.json().catch(() => ({}));
    const code = String(body.card_code || '').trim().toUpperCase();
    const phone = normalizePhone(body.phone);
    const otp = String(body.code || '').replace(/\D/g, '');
    const ip = clientIp(req);

    if (!/^[A-Z0-9]{6,24}$/.test(code) || !phone) {
      return Response.json({ error: 'This card link is incomplete.' }, { status: 400 });
    }
    if (otp.length !== 6) {
      return Response.json({ error: 'Enter the 6 digit code from the text.' }, { status: 400 });
    }

    const rows = await sr.entities.NfcCard.filter({ card_code: code });
    const card = rows.length === 1 ? rows[0] : null;
    if (!card || !cardOrgStrict(card)) {
      return Response.json({ error: "This isn't a BaddieLink card." }, { status: 404 });
    }
    if (card.claimed || card.owner_id || !['pending', 'active'].includes(card.status)) {
      return Response.json({ error: 'This card is already activated.', already_active: true }, { status: 409 });
    }

    if (card.phone_code_locked_until && Date.parse(card.phone_code_locked_until) > Date.now()) {
      return Response.json(
        { error: 'Too many attempts. Wait 15 minutes, then try again.', locked: true },
        { status: 429 },
      );
    }

    // Mailed cards: the slip code is a second, independent proof.
    const requiresSlip = Boolean(card.recipient_email || card.recipient_phone);
    if (requiresSlip) {
      const slip = normalizeActivationCode(body.slip_code);
      if (!slip) {
        return Response.json(
          { error: 'Enter the activation code from your slip.', code_required: true },
          { status: 409 },
        );
      }
      if (!isValidActivationInput(slip) || !card.claim_pin) {
        return Response.json({ error: 'Enter the 8-character code from your activation slip.' }, { status: 400 });
      }
      if (card.pin_locked_until && Date.parse(card.pin_locked_until) > Date.now()) {
        return Response.json({ error: 'Too many attempts. Wait 15 minutes, then try again.', locked: true }, { status: 429 });
      }
      const digest = await pinDigest(code, slip);
      if (digest !== card.claim_pin) {
        const attempts = (card.pin_attempts || 0) + 1;
        const locked = attempts >= 5;
        await sr.entities.NfcCard.updateMany(
          { id: card.id, claim_pin: card.claim_pin, claimed: { $ne: true } },
          {
            $set: {
              pin_attempts: locked ? 0 : attempts,
              pin_locked_until: locked ? new Date(Date.now() + PHONE_CODE_LOCK_MINUTES * 60000).toISOString() : null,
            },
          },
        );
        await logCardEvent(sr, { card, actorId: '', action: 'contact_activation', outcome: 'denied', detail: 'wrong_slip_code' });
        return Response.json(
          {
            error: locked
              ? "That code didn't work. Too many attempts — wait 15 minutes, then try again."
              : "That slip code didn't work. Check your slip and try again.",
            locked,
          },
          { status: 403 },
        );
      }
    }

    if (!card.phone_code_digest || card.phone_code_phone !== phone) {
      return Response.json(
        { error: 'Send yourself a new code for this number.', no_code: true },
        { status: 400 },
      );
    }

    const expired = !card.phone_code_expires_at || Date.parse(card.phone_code_expires_at) < Date.now();
    const digest = await phoneCodeDigest(otp, code, phone);
    if (expired || digest !== card.phone_code_digest) {
      const attempts = (card.phone_code_attempts || 0) + 1;
      const locked = attempts >= PHONE_CODE_MAX_ATTEMPTS;
      await sr.entities.NfcCard.update(card.id, {
        phone_code_attempts: locked ? 0 : attempts,
        phone_code_locked_until: locked ? new Date(Date.now() + PHONE_CODE_LOCK_MINUTES * 60000).toISOString() : null,
        phone_code_digest: locked || expired ? null : card.phone_code_digest,
      });
      await logPhoneVerification(sr, {
        card,
        phone,
        ip,
        result: locked ? 'locked' : 'failed',
        detail: expired ? 'expired' : 'wrong_code',
      });
      return Response.json(
        {
          error: locked
            ? "That code didn't work. Too many attempts — wait 15 minutes, then try again."
            : expired
              ? 'That code expired. Send yourself a new one.'
              : "That code didn't work. Check the text and try again.",
          locked,
          expired,
          no_code: expired,
        },
        { status: locked ? 429 : 400 },
      );
    }

    // Verified. The number identifies the member: a signed-in visitor owns the
    // card, otherwise a number already used on another card finds its account.
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    let ownerId = user?.id || '';
    if (!ownerId) {
      const prior = await sr.entities.NfcCard.filter({ activated_phone: phone });
      ownerId = prior.find((c) => c.owner_id)?.owner_id || '';
    }
    const ownedProfiles = ownerId ? await sr.entities.BaddieProfile.filter({ created_by_id: ownerId }) : [];
    const profile = ownedProfiles[0] || null;

    const now = new Date().toISOString();
    const patch: any = {
      status: 'active',
      claimed: true,
      activated_phone: phone,
      phone_verified_at: now,
      activated_date: now,
      assigned_at: now,
      assignment_source: 'contact_activation',
      claim_pin: null,
      pin_attempts: 0,
      pin_locked_until: null,
      phone_code_digest: null,
      phone_code_phone: null,
      phone_code_expires_at: null,
      phone_code_attempts: 0,
      phone_code_locked_until: null,
    };
    if (ownerId) patch.owner_id = ownerId;
    if (profile) {
      patch.assigned_profile_id = profile.id;
      patch.assigned_username = profile.username;
    }

    // The predicate, not a read-then-write, decides which activation wins.
    const result = await sr.entities.NfcCard.updateMany(
      { id: card.id, claimed: { $ne: true }, status: card.status },
      { $set: patch },
    );
    if (result?.updated !== 1) {
      return Response.json({ error: 'This card was just activated by someone else.', already_active: true }, { status: 409 });
    }

    await logPhoneVerification(sr, { card, phone, ip, result: 'verified', detail: profile ? `profile:${profile.id}` : 'no_profile_yet' });
    await logCardEvent(sr, {
      card: { ...card, owner_id: ownerId },
      actorId: ownerId,
      action: 'contact_activation',
      outcome: 'success',
      detail: 'sms_verified',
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
      return Response.json(
        { error: error.message },
        { status: 429, headers: { 'Retry-After': headers?.get?.('retry-after') ?? '60' } },
      );
    }
    console.error('verifyCardPhoneCode failed', error?.message || error);
    return Response.json({ error: 'Unable to verify that code right now.' }, { status: 500 });
  }
}