// Short activation code: 8 characters of Crockford base32, so the alphabet never
// contains I, L, O or U and a code can't be misread on a printed slip. It is
// shown as two groups of four (K7M2-9PXR), accepted with or without the dash or
// spaces, and case never matters.
//
// The 32-character hex secret issued before this format keeps working: the
// normalizer strips separators, uppercases and folds only I/L/O, so a legacy hex
// digest is unchanged and still matches its stored digest.
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

export function newActivationCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
}

export function normalizeActivationCode(value: any): string {
  return String(value ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .replace(/[IL]/g, '1')
    .replace(/O/g, '0');
}

export function formatActivationCode(value: any): string {
  const code = normalizeActivationCode(value);
  return code.length === 8 ? `${code.slice(0, 4)}-${code.slice(4)}` : code;
}

export function isShortActivationCode(value: any): boolean {
  const code = normalizeActivationCode(value);
  return code.length === 8 && Array.from(code).every((c) => ALPHABET.includes(c));
}

export function isLegacySecret(value: any): boolean {
  return /^[A-F0-9]{32}$/.test(normalizeActivationCode(value));
}

export function isValidActivationInput(value: any): boolean {
  return isShortActivationCode(value) || isLegacySecret(value);
}