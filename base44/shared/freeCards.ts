// Free giveaway card activation: one-time email codes, caps and audit helpers.
// A free card has no PIN, no slip and no payment step; it is claimed with a
// 6-digit code sent to the email that will own it.
export const FREE_CODE_TTL_MINUTES = 10;
export const FREE_CODE_MAX_ATTEMPTS = 5;
export const FREE_CODE_LOCK_MINUTES = 15;
export const FREE_RESEND_COOLDOWN_SECONDS = 60;
export const FREE_CARDS_PER_EMAIL = 3;
export const FREE_ACTIVATIONS_PER_IP_PER_DAY = 5;

export const ACTIVATION_RESULTS = [
  'code_sent',
  'activated',
  'failed',
  'locked',
  'refused',
  'admin_reassign',
];

export function newSixDigitCode(): string {
  const bytes = crypto.getRandomValues(new Uint32Array(1));
  return String(bytes[0] % 1000000).padStart(6, '0');
}

export async function freeCodeDigest(code: string, cardCode: string, email: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${cardCode}:${email}:${code}`);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function clientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for') || req.headers.get('cf-connecting-ip') || '';
  return String(forwarded).split(',')[0].trim().slice(0, 64);
}

export function startOfUtcDay(): string {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString();
}

// Audit line for every activation attempt. The code itself is never stored.
export async function logFreeActivation(
  sr: any,
  { card = null, cardCode = '', email = '', ip = '', result, detail = '' }: any,
) {
  try {
    await sr.entities.FreeCardActivation.create({
      organization_id: 'baddietap',
      card_id: card?.id || '',
      card_code: card?.card_code || cardCode || '',
      email: String(email || '').slice(0, 200),
      ip: String(ip || '').slice(0, 64),
      result,
      detail: String(detail || '').slice(0, 300),
    });
  } catch (error) {
    console.error('free activation log failed', error?.message || error);
  }
}

export function isFreeCard(card: any): boolean {
  return !!card && card.batch_type === 'free';
}