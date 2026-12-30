// Phone-first card activation: one-time 6-digit codes sent by SMS through
// Telnyx. Codes are stored as digests, single use, and every send keeps an
// audit line with the number, the consent wording and the timestamp.
import { secrets } from 'base44:runtime';

export const PHONE_CODE_TTL_MINUTES = 10;
export const PHONE_CODE_MAX_ATTEMPTS = 5;
export const PHONE_CODE_LOCK_MINUTES = 15;
export const PHONE_RESEND_COOLDOWN_SECONDS = 60;
export const PHONE_CODES_PER_HOUR = 3;
export const PHONE_CODES_PER_IP_PER_HOUR = 10;

// Shown next to the send button; also stored with the consent record.
export const PHONE_CONSENT_TEXT =
  "We'll text you a 6 digit code to verify your number. Message and data rates may apply.";

export const PHONE_ACTIVATION_RESULTS = [
  'consent_recorded',
  'code_sent',
  'verified',
  'failed',
  'locked',
  'refused',
  'unavailable',
];

// E.164 or nothing: the number is a contact channel, never a credential.
export function normalizePhone(raw: unknown): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) return '';
  if (digits.startsWith('0')) return '';
  return `+${digits}`;
}

export function maskedPhone(e164: string): string {
  if (!e164 || e164.length < 5) return e164 || '';
  return `${e164.slice(0, e164.length - 4).replace(/\d(?=\d{2})/g, '•')}${e164.slice(-4)}`;
}

export async function phoneCodeDigest(code: string, cardCode: string, phone: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${cardCode}:${phone}:${code}`);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function activationMessage(code: string): string {
  return `Your BaddieLink code is ${code}. It expires in ${PHONE_CODE_TTL_MINUTES} minutes. Reply STOP to opt out, HELP for help.`;
}

// Telnyx credentials are read at runtime, on the server only. A missing key or a
// failed send is reported as unavailable: the caller must not activate anything.
export async function sendSms(to: string, text: string): Promise<{ ok: boolean; reason?: string; detail?: string }> {
  let apiKey = '';
  let from = '';
  try {
    apiKey = secrets.get('TELNYX_API_KEY') || '';
    from = secrets.get('TELNYX_FROM_NUMBER') || '';
  } catch (error) {
    apiKey = '';
    from = '';
  }
  if (!apiKey || !from) {
    console.warn('telnyx not configured: TELNYX_API_KEY / TELNYX_FROM_NUMBER missing');
    return { ok: false, reason: 'unconfigured' };
  }
  try {
    const res = await fetch('https://api.telnyx.com/v2/messages', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to, text }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error('telnyx send failed', res.status, String(detail).slice(0, 300));
      return { ok: false, reason: 'provider_error', detail: `http_${res.status}` };
    }
    return { ok: true };
  } catch (error) {
    console.error('telnyx send threw', error?.message || error);
    return { ok: false, reason: 'network', detail: String(error?.message || error).slice(0, 120) };
  }
}

// One audit line per attempt: the number in E.164, when consent was given and
// what came of it. The code itself is never written here.
export async function logPhoneVerification(
  sr: any,
  { card = null, phone = '', ip = '', result, detail = '', consented = false }: any,
) {
  try {
    return await sr.entities.PhoneVerification.create({
      organization_id: 'baddietap',
      card_id: card?.id || '',
      card_code: card?.card_code || '',
      phone: String(phone || '').slice(0, 20),
      ip: String(ip || '').slice(0, 64),
      purpose: 'card_activation',
      consent_text: consented ? PHONE_CONSENT_TEXT : '',
      consented_at: consented ? new Date().toISOString() : null,
      result,
      detail: String(detail || '').slice(0, 300),
    });
  } catch (error) {
    console.error('phone verification log failed', error?.message || error);
    return null;
  }
}