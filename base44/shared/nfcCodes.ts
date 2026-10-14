// Sequential public product IDs for BaddieLink physical products.
// Format: BL + 5 digits minimum (BL10001, BL10002, …). A product ID is public —
// it is printed on the product and encoded in its permanent /t/ URL — and is
// never a credential.
//
// The number to issue next lives in NfcIdConfig so an admin can raise it from
// the dashboard. It can never move below the highest ID already issued, and it
// never drops back into the BL00001 range: the baseline is BL10001 so a
// brand-new catalogue never looks like it sold product #1.

export const DEFAULT_START_NUMBER = 10001;
const CONFIG_KEY = 'baddielink';
const SEQ_RE = /^BL(\d{5,})$/;
const SEQ_QUERY = '^BL\\d{5,}$';

export function sequentialCode(n: number): string {
  return 'BL' + String(n).padStart(5, '0');
}

async function highestIssued(sr): Promise<number> {
  const page = await sr.entities.NfcCard.filter(
    { card_code: { $regex: SEQ_QUERY } },
    { sort: '-card_code', limit: 500 }
  );
  let max = 0;
  for (const row of page.items || []) {
    const m = SEQ_RE.exec(String(row.card_code || '').toUpperCase());
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return max;
}

// The lowest number that may still be issued: the baseline, and always above
// every ID already out in the world.
async function lowestAllowed(sr): Promise<number> {
  return Math.max(DEFAULT_START_NUMBER, (await highestIssued(sr)) + 1);
}

export async function readCounter(sr): Promise<number> {
  const found = await sr.entities.NfcIdConfig.filter({ config_key: CONFIG_KEY });
  let config = found[0];
  if (!config) {
    config = await sr.entities.NfcIdConfig.create({ config_key: CONFIG_KEY, next_number: DEFAULT_START_NUMBER });
  }
  const value = parseInt(config.next_number, 10);
  return Number.isFinite(value) ? value : DEFAULT_START_NUMBER;
}

async function writeCounter(sr, next: number, userId = ''): Promise<void> {
  const found = await sr.entities.NfcIdConfig.filter({ config_key: CONFIG_KEY });
  const config = found[0];
  if (config) await sr.entities.NfcIdConfig.update(config.id, { next_number: next, updated_by: userId });
  else await sr.entities.NfcIdConfig.create({ config_key: CONFIG_KEY, next_number: next, updated_by: userId });
}

export async function minimumNextNumber(sr): Promise<number> {
  return await lowestAllowed(sr);
}

// Admin-set counter. Raising is always allowed; a value at or below an ID
// already issued is refused so no two products can ever share an ID.
export async function setNextNumber(sr, requested: number, userId = ''): Promise<{ ok: boolean; next_number?: number; minimum?: number }> {
  const minimum = await lowestAllowed(sr);
  const value = Math.floor(requested);
  if (!Number.isFinite(value) || value < minimum) return { ok: false, minimum };
  await writeCounter(sr, value, userId);
  return { ok: true, next_number: value, minimum };
}

export async function nextSequentialCodes(sr, count: number): Promise<string[]> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const configured = await readCounter(sr);
    const floor = await lowestAllowed(sr);
    const start = Math.max(configured, floor);
    const codes = Array.from({ length: count }, (_, i) => sequentialCode(start + i));
    const clash = await sr.entities.NfcCard.filter({ card_code: { $in: codes } }, { limit: 1 });
    if (!(clash.items || []).length) {
      await writeCounter(sr, start + count);
      return codes;
    }
  }
  throw new Error('Unable to allocate unique product IDs.');
}