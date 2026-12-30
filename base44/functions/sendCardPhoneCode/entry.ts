import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { cardOrgStrict } from '../../shared/cardActivation.ts';
import { clientIp, newSixDigitCode } from '../../shared/freeCards.ts';
import {
  PHONE_CODE_TTL_MINUTES,
  PHONE_RESEND_COOLDOWN_SECONDS,
  PHONE_CODES_PER_HOUR,
  PHONE_CODES_PER_IP_PER_HOUR,
  normalizePhone,
  phoneCodeDigest,
  activationMessage,
  sendSms,
  logPhoneVerification,
} from '../../shared/phoneVerification.ts';

const HOUR = 3600000;

// Public: texts a one-time 6-digit code to the number activating this card.
// The card is not touched beyond the code's digest — activation only happens in
// verifyCardPhoneCode, once that code comes back correct. If Telnyx is not
// configured or the send fails, nothing is stored and nothing activates.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const sr = base44.asServiceRole;
    const body = await req.json().catch(() => ({}));
    const code = String(body.card_code || '').trim().toUpperCase();
    const phone = normalizePhone(body.phone);
    const ip = clientIp(req);

    if (!/^[A-Z0-9]{6,24}$/.test(code)) {
      return Response.json({ error: 'This card link is incomplete.' }, { status: 400 });
    }
    if (!phone) {
      return Response.json({ error: 'Enter a phone number with its country code.' }, { status: 400 });
    }
    if (body.consent !== true) {
      return Response.json({ error: 'Agree to receive the verification text first.' }, { status: 400 });
    }

    const rows = await sr.entities.NfcCard.filter({ card_code: code });
    const card = rows.length === 1 ? rows[0] : null;
    if (!card || !cardOrgStrict(card)) {
      return Response.json({ error: "This isn't a BaddieLink card." }, { status: 404 });
    }
    if (card.claimed || card.owner_id || !['pending', 'active'].includes(card.status)) {
      return Response.json({ error: 'This card is already activated.', already_active: true }, { status: 409 });
    }
    if (card.batch_type === 'free') {
      return Response.json({ error: 'Free giveaway cards activate by email instead.', free_card: true }, { status: 409 });
    }

    if (card.phone_code_locked_until && Date.parse(card.phone_code_locked_until) > Date.now()) {
      return Response.json(
        { error: 'Too many attempts on this card. Wait 15 minutes, then try again.', locked: true },
        { status: 429 },
      );
    }

    if (
      card.phone_code_sent_at &&
      card.phone_code_phone === phone &&
      Date.now() - Date.parse(card.phone_code_sent_at) < PHONE_RESEND_COOLDOWN_SECONDS * 1000
    ) {
      const retry = Math.max(
        1,
        Math.ceil((PHONE_RESEND_COOLDOWN_SECONDS * 1000 - (Date.now() - Date.parse(card.phone_code_sent_at))) / 1000),
      );
      return Response.json(
        { error: `Wait ${retry} seconds before sending another code.`, cooldown: true, retry_after: retry },
        { status: 429, headers: { 'Retry-After': String(retry) } },
      );
    }

    const since = new Date(Date.now() - HOUR).toISOString();
    const [byPhone, byIp] = await Promise.all([
      sr.entities.PhoneVerification.count({ phone, result: 'code_sent', created_date: { $gte: since } }),
      sr.entities.PhoneVerification.count({ ip, result: 'code_sent', created_date: { $gte: since } }),
    ]);
    if (byPhone >= PHONE_CODES_PER_HOUR || byIp >= PHONE_CODES_PER_IP_PER_HOUR) {
      await logPhoneVerification(sr, {
        card,
        phone,
        ip,
        result: 'refused',
        detail: byPhone >= PHONE_CODES_PER_HOUR ? 'phone_hour_limit' : 'ip_hour_limit',
      });
      return Response.json(
        { error: 'Too many codes sent to this number. Try again in an hour.', refused: true },
        { status: 429 },
      );
    }

    // Consent is written before the message goes out, not after.
    const audit = await logPhoneVerification(sr, { card, phone, ip, result: 'consent_recorded', consented: true });

    const otp = newSixDigitCode();
    const sent = await sendSms(phone, activationMessage(otp));
    if (!sent.ok) {
      if (audit?.id) {
        await sr.entities.PhoneVerification.update(audit.id, {
          result: 'unavailable',
          detail: sent.reason === 'unconfigured' ? 'provider_unconfigured' : sent.detail || 'send_failed',
        }).catch(() => {});
      }
      return Response.json({ error: 'unavailable', unavailable: true }, { status: 503 });
    }

    const digest = await phoneCodeDigest(otp, code, phone);
    await sr.entities.NfcCard.update(card.id, {
      phone_code_digest: digest,
      phone_code_phone: phone,
      phone_code_expires_at: new Date(Date.now() + PHONE_CODE_TTL_MINUTES * 60000).toISOString(),
      phone_code_attempts: 0,
      phone_code_locked_until: null,
      phone_code_sent_at: new Date().toISOString(),
    });

    if (audit?.id) {
      await sr.entities.PhoneVerification.update(audit.id, { result: 'code_sent', detail: 'sent' }).catch(() => {});
    }

    return Response.json({
      sent: true,
      phone,
      expires_in_minutes: PHONE_CODE_TTL_MINUTES,
      cooldown_seconds: PHONE_RESEND_COOLDOWN_SECONDS,
      // A card printed with a recipient on file was mailed out: it still needs
      // its slip code, which the page asks for with the texted code.
      slip_required: Boolean(card.recipient_email || card.recipient_phone),
    });
  } catch (error) {
    if (error.status === 429) {
      const { headers } = error.originalError?.response ?? error.response ?? error;
      return Response.json(
        { error: error.message },
        { status: 429, headers: { 'Retry-After': headers?.get?.('retry-after') ?? '60' } },
      );
    }
    console.error('sendCardPhoneCode failed', error?.message || error);
    return Response.json({ error: 'We could not send that code. Try again in a moment.' }, { status: 500 });
  }
}