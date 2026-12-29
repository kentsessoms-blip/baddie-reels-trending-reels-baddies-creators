import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { ORG_ID, cardOrgStrict, logCardEvent } from '../../shared/cardActivation.ts';
import { setPrimaryCard } from '../../shared/memberIdentity.ts';
import {
  FREE_CODE_MAX_ATTEMPTS,
  FREE_CODE_LOCK_MINUTES,
  FREE_CARDS_PER_EMAIL,
  FREE_ACTIVATIONS_PER_IP_PER_DAY,
  isFreeCard,
  freeCodeDigest,
  clientIp,
  startOfUtcDay,
  logFreeActivation,
} from '../../shared/freeCards.ts';

const BAD_CODE = "That code didn't work, try again or send a new one.";

async function loadOpenCard(sr: any, code: string) {
  const rows = await sr.entities.NfcCard.filter({ card_code: code });
  const card = rows.length === 1 ? rows[0] : null;
  if (!card || !cardOrgStrict(card) || !isFreeCard(card)) return { error: 'not_found', status: 404 };
  if (card.owner_id || card.claimed) return { error: 'already_claimed', status: 409 };
  if (!['pending', 'active'].includes(card.status)) return { error: 'inactive', status: 409 };
  return { card };
}

// Binds an unclaimed free card to one member. The database predicate decides
// which request wins, so two codes racing for the same card cannot both bind.
async function bindCard(sr: any, card: any, user: any, email: string, ip: string) {
  const profiles = await sr.entities.BaddieProfile.filter({ created_by_id: user.id });
  const profile = profiles.find((p: any) => !p.organization_id || p.organization_id === ORG_ID) || profiles[0] || null;
  const now = new Date().toISOString();

  const latest = await sr.entities.NfcCard.get(card.id);
  if (!latest || latest.owner_id || latest.claimed) return { error: 'already_claimed', status: 409 };

  const bound = await sr.entities.NfcCard.updateMany(
    { id: card.id, claimed: { $ne: true } },
    {
      $set: {
        owner_id: user.id,
        assigned_profile_id: profile?.id || '',
        assigned_username: profile?.username || '',
        status: 'active',
        claimed: true,
        assignment_source: 'free_activation',
        assigned_at: now,
        activated_date: now,
        activated_email: email,
        activated_ip: ip,
        claim_pin: null,
        pin_attempts: 0,
        pin_locked_until: null,
        free_code_digest: null,
        free_code_email: null,
        free_code_expires_at: null,
        free_code_attempts: 0,
        free_code_locked_until: null,
      },
    },
  );
  if (bound?.updated !== 1) return { error: 'already_claimed', status: 409 };

  if (profile) {
    try { await setPrimaryCard(sr, user.id, card.id, profile.id); } catch (error) { /* non-fatal */ }
  }
  await logCardEvent(sr, { card: { ...card, owner_id: user.id }, actorId: user.id, action: 'activate', outcome: 'success', detail: 'free_activation' });
  await logFreeActivation(sr, { card, email, ip, result: 'activated', detail: profile ? 'existing_member' : 'new_account' });

  return { status: profile ? 'added' : 'created', username: profile?.username || '' };
}

// Public: turns an emailed code into a claimed free card.
// - A member's own code is checked here (attempts and 15-minute lock included).
// - A brand-new account is verified by the platform auth service; the page then
//   calls this again with that session (bind: true) to attach the card.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const sr = base44.asServiceRole;
    const body = await req.json().catch(() => ({}));
    const code = String(body.code || '').trim().toUpperCase();
    const email = String(body.email || '').trim().toLowerCase();
    const otp = String(body.otp || '').replace(/\D/g, '');
    const ip = clientIp(req);
    if (!code || !email) return Response.json({ error: BAD_CODE }, { status: 400 });

    const opened = await loadOpenCard(sr, code);
    if (opened.error) return Response.json({ error: opened.error }, { status: opened.status });
    const card = opened.card;

    // Second call from a newly signed-in account: the session proves the email.
    if (body.bind === true) {
      const user = await base44.auth.me().catch(() => null);
      if (!user || String(user.email || '').toLowerCase() !== email) {
        return Response.json({ error: 'account_unavailable' }, { status: 401 });
      }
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
      const result = await bindCard(sr, card, user, email, ip);
      return Response.json(result, { status: result.error ? result.status : 200 });
    }

    if (otp.length !== 6) return Response.json({ error: BAD_CODE }, { status: 400 });

    // No code of ours on this card means the address is signing up: the code in
    // their inbox is the platform's, and only the page can verify it.
    if (!card.free_code_digest || card.free_code_email !== email) {
      return Response.json({ platform_code: true });
    }

    if (card.free_code_locked_until && Date.parse(card.free_code_locked_until) > Date.now()) {
      await logFreeActivation(sr, { card, email, ip, result: 'locked', detail: 'locked' });
      return Response.json({ error: 'locked' }, { status: 429 });
    }

    const expired = !card.free_code_expires_at || Date.parse(card.free_code_expires_at) < Date.now();
    const digest = await freeCodeDigest(otp, code, email);
    if (expired || digest !== card.free_code_digest) {
      const attempts = (card.free_code_attempts || 0) + 1;
      const locked = attempts >= FREE_CODE_MAX_ATTEMPTS;
      await sr.entities.NfcCard.update(card.id, {
        free_code_attempts: locked ? 0 : attempts,
        free_code_locked_until: locked ? new Date(Date.now() + FREE_CODE_LOCK_MINUTES * 60000).toISOString() : null,
        free_code_digest: locked ? null : card.free_code_digest,
      });
      await logFreeActivation(sr, { card, email, ip, result: locked ? 'locked' : 'failed', detail: expired ? 'expired' : 'wrong_code' });
      return Response.json({ error: locked ? 'locked' : BAD_CODE }, { status: locked ? 429 : 400 });
    }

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

    const user = (await sr.entities.User.filter({ email }))[0] || null;
    if (!user) return Response.json({ error: 'account_unavailable' }, { status: 409 });

    const result = await bindCard(sr, card, user, email, ip);
    return Response.json(result, { status: result.error ? result.status : 200 });
  } catch (error) {
    console.error('activateFreeCard failed', error?.message || error);
    return Response.json({ error: 'We could not activate that card. Try again in a moment.' }, { status: 500 });
  }
}