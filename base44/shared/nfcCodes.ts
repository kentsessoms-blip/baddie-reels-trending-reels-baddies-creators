// Sequential public product IDs for BaddieLink physical products.
// An ID is public (it is printed on the product and encoded in its /t/ URL) and
// is never a credential. New IDs continue from the highest existing BL######
// code so bulk batches never reuse a number.

const SEQ_RE = /^BL(\d{6,})$/;

export function sequentialCode(n: number): string {
  return 'BL' + String(n).padStart(6, '0');
}

async function highestNumber(sr): Promise<number> {
  const page = await sr.entities.NfcCard.filter(
    { card_code: { $regex: '^BL\\d{6,}$' } },
    { sort: '-card_code', limit: 200 }
  );
  let max = 0;
  for (const row of page.items || []) {
    const m = SEQ_RE.exec(String(row.card_code || '').toUpperCase());
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return max;
}

export async function nextSequentialCodes(sr, count: number): Promise<string[]> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const max = await highestNumber(sr);
    const codes = Array.from({ length: count }, (_, i) => sequentialCode(max + i + 1));
    const clash = await sr.entities.NfcCard.filter({ card_code: { $in: codes } }, { limit: 1 });
    if (!(clash.items || []).length) return codes;
  }
  throw new Error('Unable to allocate unique product IDs.');
}