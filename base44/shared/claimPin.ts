export function newCode() { const bytes = crypto.getRandomValues(new Uint8Array(10)); const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return 'BL' + Array.from(bytes, b => alphabet[b % alphabet.length]).join(''); }
export function newPin() { const bytes = crypto.getRandomValues(new Uint8Array(16)); return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('').toUpperCase(); }
export async function pinDigest(code, pin) { const bytes = new TextEncoder().encode(code + ':' + pin); const hash = await crypto.subtle.digest('SHA-256', bytes); return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join(''); }
export function safeCard(card) { const { claim_pin, pin_attempts, pin_locked_until, ...safe } = card; return safe; }

/** Consume the exact one-time digest only while the device is still unassigned and claimable.
 * The database predicate, not a read-then-write sequence, decides which claim wins.
 * Readback is a separate integrity check; callers must treat any conflict as denial. */
export async function consumeClaimSecret(sr: any, card: any, digest: string, patch: any) {
  if (!card?.id || !digest || card.claim_pin !== digest || card.owner_id || card.claimed
      || !['active','pending'].includes(card.status)) return null;
  if (card.pin_locked_until && Date.parse(card.pin_locked_until) > Date.now()) return null;
  const org = card.organization_id
    ? { organization_id: card.organization_id }
    : { $or: [{ organization_id: { $exists: false } }, { organization_id: null }, { organization_id: '' }] };
  const result = await sr.entities.NfcCard.updateMany({
    $and: [
      { id: card.id, status: card.status, claim_pin: digest },
      org,
      { $or: [{ owner_id: { $exists: false } }, { owner_id: null }, { owner_id: '' }] },
      { claimed: { $ne: true } },
      { $or: [{ pin_locked_until: { $exists: false } }, { pin_locked_until: null },
        { pin_locked_until: '' }, { pin_locked_until: { $lte: new Date().toISOString() } }] }
    ]
  }, { $set: patch });
  if (result?.updated !== 1) return null;
  const saved = await sr.entities.NfcCard.get(card.id).catch(() => null);
  return saved && saved.owner_id === patch.owner_id && saved.claimed === true
    && saved.status === 'active' && !saved.claim_pin ? saved : null;
}
