// Shared card activation rules: organization scoping, owned-profile resolution,
// verified pre-assignment, per-user rate limiting and secret-free audit history.
export const ORG_ID = 'baddietap';
export const ACTIVATION_DENIAL_LIMIT = 10;
export const ACTIVATION_WINDOW_MINUTES = 15;

// Lenient org check for read-only tap resolution: legacy cards without an
// explicit organization_id are allowed to resolve (they only redirect to
// their assigned profile — no cross-tenant data is exposed).
export function cardOrgOk(card) {
  return !!card && (!card.organization_id || card.organization_id === ORG_ID);
}

// Strict org check for all mutations (activation, claim, relink, revoke,
// replacement): a card WITHOUT an organization_id is quarantined — it is
// excluded from cross-tenant claims or mutations until an admin inspects
// authoritative ownership evidence and assigns the correct organization.
// Never guess from a card's destination or bulk-assign blindly.
export function cardOrgStrict(card) {
  return !!card && !!card.organization_id && card.organization_id === ORG_ID;
}

// The username only selects which of the caller's own profiles a card opens.
// It is never treated as a credential or as proof of physical-card ownership.
export function normalizeUsername(raw) {
  let s = String(raw || '').trim().toLowerCase();
  s = s.replace(/^https?:\/\//, '').replace(/^(www\.)?baddielink\.me\//, '');
  return s.replace(/^@/, '').split(/[/?#]/)[0];
}

export async function findOwnedProfile(sr, userId, username) {
  const found = await sr.entities.BaddieProfile.filter({ username });
  return found.find((p) => p.created_by_id === userId && (!p.organization_id || p.organization_id === ORG_ID)) || null;
}

// A card is securely pre-assigned only when authorized provisioning recorded
// it, or when its legacy checkout order is paid by this same buyer.
export async function verifiedAssignment(sr, card, userId) {
  if (card.owner_id !== userId) return false;
  if (card.assignment_source === 'verified_order' || card.assignment_source === 'admin_account') return true;
  if (!card.source_order_id) return false;
  let order = await sr.entities.CardOrder.get(card.source_order_id).catch(() => null);
  if (!order) order = (await sr.entities.CardOrder.filter({ order_number: card.source_order_id }))[0] || null;
  return !!order && order.payment_status === 'paid' && order.user_id === userId;
}

export async function recentDenials(sr, userId) {
  const since = new Date(Date.now() - ACTIVATION_WINDOW_MINUTES * 60000).toISOString();
  const rows = await sr.entities.CardAuditEvent.filter({ actor_user_id: userId, outcome: 'denied', created_date: { $gte: since } }, '-created_date', ACTIVATION_DENIAL_LIMIT);
  return rows.length;
}

// Audit entries never contain secrets, PIN digests or email addresses.
export async function logCardEvent(sr, { card = null, cardCode = '', actorId = '', actorRole = 'member', action, outcome, detail = '' }) {
  await sr.entities.CardAuditEvent.create({
    organization_id: ORG_ID,
    card_id: card?.id || '',
    card_code: card?.card_code || cardCode || '',
    owner_user_id: card?.owner_id || '',
    actor_user_id: actorId,
    actor_role: actorRole,
    action,
    outcome,
    detail: String(detail).slice(0, 300),
  });
}