import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { cardOrgStrict } from '../../shared/cardActivation.ts';
import {
  FREE_CODE_TTL_MINUTES,
  FREE_RESEND_COOLDOWN_SECONDS,
  FREE_CARDS_PER_EMAIL,
  FREE_ACTIVATIONS_PER_IP_PER_DAY,
  isFreeCard,
  newSixDigitCode,
  freeCodeDigest,
  clientIp,
  startOfUtcDay,
  logFreeActivation,
} from '../../shared/freeCards.ts';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Public: emails a one-time 6-digit activation code for a free giveaway card.
// An existing member gets the code from us; a new address is told to use the
// app's own sign-up code, so the account is created and verified by the
// platform auth service (a backend function cannot create or sign in a user).
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const sr = base44.asServiceRole;
    const body = await req.json().catch(() => ({}));
    const code = String(body.code || '').trim().toUpperCase();
    const email = String(body.email || '').trim().toLowerCase();
    const ip = clientIp(req);
    if (!code || !EMAIL_RE.test(email)) return Response.json({ error: 'Enter a valid email address.' }, { status: 400 });

    const rows = await sr.entities.NfcCard.filter({ card_code: code });
    const card = rows.length === 1 ? rows[0] : null;
    if (!card || !cardOrgStrict(card) || !isFreeCard(card)) return Response.json({ error: 'not_found' }, { status: 404 });
    if (card.owner_id || card.claimed) return Response.json({ error: 'already_claimed' }, { status: 409 });
    if (!['pending', 'active'].includes(card.status)) return Response.json({ error: 'inactive' }, { status: 409 });

    const usedByEmail = await sr.entities.FreeCardActivation.count({ email, result: 'activated' });
    if (usedByEmail >= FREE_CARDS_PER_EMAIL) {
      await logFreeActivation(sr, { card, email, ip, result: 'refused', detail: 'email_limit' });
      return Response.json({ error: 'email_limit' }, { status: 429 });
    }
    const usedByIp = await sr.entities.FreeCardActivation.count({ ip, result: 'activated', created_date: { $gte: startOfUtcDay() } });
    if (usedByIp >= FREE_ACTIVATIONS_PER_IP_PER_DAY) {
      await logFreeActivation(sr, { card, email, ip, result: 'refused', detail: 'ip_limit' });
      return Response.json({ error: 'ip_limit' }, { status: 429 });
    }
    if (card.free_code_sent_at && Date.now() - Date.parse(card.free_code_sent_at) < FREE_RESEND_COOLDOWN_SECONDS * 1000) {
      return Response.json({ error: 'cooldown' }, { status: 429 });
    }

    const existing = (await sr.entities.User.filter({ email }))[0] || null;
    if (!existing) {
      // The page signs this address up with the app's own verification code.
      await sr.entities.NfcCard.update(card.id, { free_code_sent_at: new Date().toISOString() });
      await logFreeActivation(sr, { card, email, ip, result: 'code_sent', detail: 'signup_code' });
      return Response.json({ sent: true, method: 'signup', cooldown_seconds: FREE_RESEND_COOLDOWN_SECONDS });
    }

    const otp = newSixDigitCode();
    const digest = await freeCodeDigest(otp, code, email);
    await sr.entities.NfcCard.update(card.id, {
      free_code_digest: digest,
      free_code_email: email,
      free_code_expires_at: new Date(Date.now() + FREE_CODE_TTL_MINUTES * 60000).toISOString(),
      free_code_attempts: 0,
      free_code_locked_until: null,
      free_code_sent_at: new Date().toISOString(),
    });

    await sr.integrations.Core.SendEmail({
      to: email,
      template_name: 'FreeCardCode',
      variables: { code: otp, minutes: String(FREE_CODE_TTL_MINUTES) },
      category: 'transactional',
    });

    await logFreeActivation(sr, { card, email, ip, result: 'code_sent', detail: 'member' });
    return Response.json({ sent: true, method: 'code', cooldown_seconds: FREE_RESEND_COOLDOWN_SECONDS });
  } catch (error) {
    console.error('requestFreeCardCode failed', error?.message || error);
    return Response.json({ error: 'We could not send that code. Try again in a moment.' }, { status: 500 });
  }
}