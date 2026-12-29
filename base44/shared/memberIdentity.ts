// Member identity: one stable non-sensitive member number + one unguessable
// canonical-QR public token per user. Assigned once, persisted, never changed
// by profile edits. The number/token are NEVER credentials — they cannot
// authorize record access; only the server-side service role mutates them.
import { PROFILE_BASE_URL } from './profileUrls.ts';

const ORG_ID = 'baddietap';
const DIGITS = '0123456789';
// base32, no ambiguous 0/O/1/I
const TOKEN_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// Normalize both array (bare filter) and page (options filter) results.
const arr = (r: any): any[] => Array.isArray(r) ? r : (r?.items ?? []);

/** Stable non-sensitive member number: "M" + 8 random digits. Not sequential. */
export function newMemberNumber(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return 'M' + Array.from(bytes, (b) => DIGITS[b % 10]).join('');
}

/** Unguessable canonical-QR token: 24 base32 chars. */
export function newPublicToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return Array.from(bytes, (b) => TOKEN_ALPHABET[b % TOKEN_ALPHABET.length]).join('');
}

/** Canonical public QR URL for a member (digital, no hardware required). */
export function memberQrUrl(token: string): string {
  return `${PROFILE_BASE_URL}/m/${encodeURIComponent(token)}`;
}

/** Collision-safe creation. Retries on duplicate member_number / public_token. */
export async function createMemberIdentity(sr: any, userId: string, profileId: string = '') {
  for (let attempt = 0; attempt < 8; attempt++) {
    const member_number = newMemberNumber();
    const public_token = newPublicToken();
    const [byNum, byToken] = await Promise.all([
      sr.entities.MemberIdentity.filter({ member_number }, { limit: 1 }).then(arr),
      sr.entities.MemberIdentity.filter({ public_token }, { limit: 1 }).then(arr),
    ]);
    if (byNum.length || byToken.length) continue;
    return sr.entities.MemberIdentity.create({
      organization_id: ORG_ID,
      user_id: userId,
      member_number,
      public_token,
      primary_profile_id: profileId || '',
      primary_card_id: '',
      status: 'active',
      assigned_at: new Date().toISOString(),
    });
  }
  throw new Error('Unable to assign a unique member number after retries.');
}

/** Return the user's identity, creating it if missing. Idempotent. */
export async function getOrCreateMemberIdentity(sr: any, userId: string, profileId: string = '') {
  const found = await sr.entities.MemberIdentity.filter({ user_id: userId }, { limit: 1 }).then(arr);
  if (found.length) return reconcilePrimary(sr, found[0]);
  return createMemberIdentity(sr, userId, profileId);
}

/** Ensure primary_card_id points to an active card the user still owns. */
export async function reconcilePrimary(sr: any, identity: any) {
  if (identity.primary_card_id) {
    const card = await sr.entities.NfcCard.get(identity.primary_card_id).catch(() => null);
    if (card && card.owner_id === identity.user_id && card.status === 'active') {
      return identity;
    }
  }
  const cards = await sr.entities.NfcCard.filter(
    { owner_id: identity.user_id, status: 'active' },
    { sort: '-created_date', limit: 20 }
  ).then(arr);
  const active = cards[0];
  if (active) {
    return sr.entities.MemberIdentity.update(identity.id, {
      primary_card_id: active.id,
      primary_profile_id: active.assigned_profile_id || identity.primary_profile_id,
    });
  }
  if (identity.primary_card_id) {
    return sr.entities.MemberIdentity.update(identity.id, { primary_card_id: '' });
  }
  return identity;
}

/**
 * Set a newly claimed/activated card as the primary. Retires the previous
 * primary (marks it `replaced`) so each member has exactly one active primary
 * card. The canonical member number / digital identity is preserved.
 */
export async function setPrimaryCard(sr: any, userId: string, cardId: string, profileId: string) {
  const identity = await getOrCreateMemberIdentity(sr, userId, profileId);
  if (identity.primary_card_id && identity.primary_card_id !== cardId) {
    const old = await sr.entities.NfcCard.get(identity.primary_card_id).catch(() => null);
    if (old && old.owner_id === userId && old.status === 'active') {
      await sr.entities.NfcCard.update(old.id, { status: 'replaced' });
    }
  }
  return sr.entities.MemberIdentity.update(identity.id, { primary_card_id: cardId, primary_profile_id: profileId });
}