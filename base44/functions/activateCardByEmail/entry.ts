import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { cardOrgStrict, ORG_ID, logCardEvent } from '../../shared/cardActivation.ts';
import { cardTapUrl, canonicalProfileUrl } from '../../shared/profileUrls.ts';
import { newSixDigitCode, freeCodeDigest, clientIp, logFreeActivation } from '../../shared/freeCards.ts';
import { normalizeActivationCode, isValidActivationInput } from '../../shared/activationCode.ts';
import { pinDigest } from '../../shared/claimPin.ts';

const empty = (key) => ({ $or: [{ [key]: { $exists: false } }, { [key]: null }, { [key]: '' }] });
const snapshot = (key, value) => value == null || value === '' ? empty(key) : { [key]: value };
const clean = (value, max) => typeof value === 'string' && value.length <= max ? value.trim() : '';
const fail = (error, status, retry) => Response.json({ error }, { status, headers: retry ? { 'Retry-After': String(retry) } : {} });
const conflict = () => fail('This card changed. Reopen its link and try again.', 409);
const unavailable = () => fail('Email verification is temporarily unavailable. Try again later or contact support.', 503);
const locked = (value) => Date.parse(value) > Date.now();
const profileFor = async (sr, id) => id ? (await sr.entities.BaddieProfile.filter({ created_by_id: id })).find((p) => !p.organization_id || p.organization_id === ORG_ID) : null;
const publicProfile = (p) => p && !p.is_private && (!p.visibility || p.visibility === 'public') ? canonicalProfileUrl(p.username) : '';

async function attach(base44, sr, card) {
  const user = await base44.auth.me().catch((e) => e.status === 401 ? null : Promise.reject(e));
  if (!user) return fail('Sign in with the email you used to activate this card.', 401);
  const email = user.email?.trim().toLowerCase();
  if (card.status !== 'active' || !card.claimed || card.assignment_source !== 'contact_activation' || !email || card.activated_email !== email || card.free_code_email !== email || (card.owner_id && card.owner_id !== user.id)) {
    return fail('Sign in with the account that owns this card.', 403);
  }
  if (card.assigned_profile_id && card.owner_id === user.id) return Response.json({ attached: true, profile_url: canonicalProfileUrl(card.assigned_username) });
  const profile = await profileFor(sr, user.id);
  const result = await sr.entities.NfcCard.updateMany({ $and: [
    { id: card.id, status: 'active', claimed: true, assignment_source: 'contact_activation', activated_email: email, free_code_email: email },
    snapshot('owner_id', card.owner_id), empty('assigned_profile_id'),
  ] }, { $set: { owner_id: user.id, assigned_at: new Date().toISOString(), ...(profile ? { assigned_profile_id: profile.id, assigned_username: profile.username } : {}) } });
  return result?.updated === 1 ? Response.json({ attached: true, profile_url: profile ? canonicalProfileUrl(profile.username) : '' }) : conflict();
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const sr = base44.asServiceRole;
    const body = await req.json().catch(() => null);
    const code = clean(body?.card_code, 24).toUpperCase();
    const email = clean(body?.email, 200).toLowerCase();
    const action = body?.action;
    if (!/^[A-Z0-9]{6,24}$/.test(code) || !['send', 'verify', 'attach'].includes(action)) return fail('Open your card link to continue.', 400);
    if (action !== 'attach' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Enter a valid email address.', 400);
    const cards = await sr.entities.NfcCard.filter({ card_code: code });
    const card = cards.length === 1 ? cards[0] : null;
    if (!cardOrgStrict(card) || card.batch_type === 'free') return fail('This card is not eligible for email activation.', 404);
    if (action === 'attach') return await attach(base44, sr, card);
    if (card.claimed || card.owner_id || !card.claim_pin || !['pending', 'active'].includes(card.status)) return fail('This card is no longer available to activate.', 409);
    const ip = clientIp(req);
    const audit = (result, detail) => logFreeActivation(sr, { card, email, ip, result, detail });
    if (locked(card.pin_locked_until) || locked(card.free_code_locked_until)) return fail('Too many attempts. Wait 15 minutes before trying again.', 429, 900);
    const open = { id: card.id, status: card.status, claimed: { $ne: true }, claim_pin: card.claim_pin };
    const predicate = (...clauses) => ({ $and: [open, empty('owner_id'), ...clauses] });
    const slip = normalizeActivationCode(clean(body.slip_code, 40));
    const mailed = Boolean(card.recipient_email || card.recipient_phone);
    if (mailed && (!isValidActivationInput(slip) || slip === normalizeActivationCode(code))) return fail('Enter the private code from your activation slip, not the public card ID.', 400);

    if (action === 'send') {
      const elapsed = Date.now() - Date.parse(card.free_code_sent_at);
      if (elapsed < 60000) return fail('Wait 60 seconds before asking for another code.', 429, Math.ceil((60000 - elapsed) / 1000));
      const since = new Date(Date.now() - 3600000).toISOString();
      const sends = { organization_id: ORG_ID, result: 'code_sent', detail: 'paid_email_requested', created_date: { $gte: since } };
      const auditTable = sr.entities.FreeCardActivation;
      const [byEmail, byIp] = await Promise.all([auditTable.count({ ...sends, email }), auditTable.count({ ...sends, ip })]);
      if (byEmail >= 3 || byIp >= 12) { await audit('refused', 'paid_email_rate_limit'); return fail('Too many code requests. Try again in an hour.', 429, 3600); }
      const sentAt = new Date().toISOString();
      const codeState = predicate(snapshot('free_code_sent_at', card.free_code_sent_at), snapshot('free_code_locked_until', card.free_code_locked_until));
      const reserved = await sr.entities.NfcCard.updateMany(codeState, { $set: { free_code_sent_at: sentAt, free_code_digest: null, free_code_email: null, free_code_expires_at: null } });
      if (reserved?.updated !== 1) return conflict();
      const otp = newSixDigitCode();
      const digest = await freeCodeDigest(otp, code, email);
      await auditTable.create({ organization_id: ORG_ID, card_id: card.id, card_code: code, email, ip, result: 'code_sent', detail: 'paid_email_requested' });
      try {
        const delivery = await sr.integrations.Core.SendEmail({ to: email, template_name: 'CardActivationCode', variables: { code: otp }, category: 'transactional' });
        if (delivery?.success === false) { await audit('failed', 'paid_email_delivery'); return unavailable(); }
      } catch { await audit('failed', 'paid_email_delivery'); return unavailable(); }
      const ready = await sr.entities.NfcCard.updateMany(predicate({ free_code_sent_at: sentAt }, empty('free_code_digest')), { $set: { free_code_digest: digest, free_code_email: email, free_code_expires_at: new Date(Date.now() + 600000).toISOString() } });
      return ready?.updated === 1 ? Response.json({ sent: true }) : conflict();
    }

    const otp = clean(body.otp, 6);
    if (!/^\d{6}$/.test(otp) || !card.free_code_digest || email !== card.free_code_email || !locked(card.free_code_expires_at)) {
      await audit('failed', 'paid_email_missing_or_expired');
      return fail('That code is expired or unavailable. Ask for a new email code.', 400);
    }
    const currentCode = { free_code_digest: card.free_code_digest, free_code_email: email, free_code_expires_at: { $gt: new Date().toISOString() } };
    const attemptState = card.free_code_attempts ? { free_code_attempts: card.free_code_attempts } : { $or: [{ free_code_attempts: 0 }, empty('free_code_attempts')] };
    const proof = predicate(currentCode, attemptState, snapshot('free_code_locked_until', card.free_code_locked_until), snapshot('pin_locked_until', card.pin_locked_until), snapshot('recipient_email', card.recipient_email), snapshot('recipient_phone', card.recipient_phone));
    const digest = await freeCodeDigest(otp, code, email);
    const emailValid = digest === card.free_code_digest;
    const slipValid = !mailed || (emailValid && await pinDigest(code, slip) === card.claim_pin);
    if (!emailValid || !slipValid) {
      const attempts = (card.free_code_attempts || 0) + 1;
      const lock = attempts >= 5;
      const updated = await sr.entities.NfcCard.updateMany(proof, { $set: lock ? { free_code_attempts: 0, free_code_locked_until: new Date(Date.now() + 900000).toISOString(), free_code_digest: null } : { free_code_attempts: attempts } });
      if (updated?.updated !== 1) return conflict();
      await audit(lock ? 'locked' : 'failed', emailValid ? 'paid_email_wrong_slip' : 'paid_email_wrong_code');
      return lock ? fail('Too many attempts. Wait 15 minutes and request a new code.', 429, 900) : fail(emailValid ? 'That slip code did not match. Check your slip and try again.' : 'That email code did not match. Check your inbox and try again.', 400);
    }
    const users = await sr.entities.User.filter({ email });
    const owner = users.length === 1 ? users[0] : null;
    const profile = await profileFor(sr, owner?.id);
    const now = new Date().toISOString();
    const activated = await sr.entities.NfcCard.updateMany(proof, { $set: {
      status: 'active', claimed: true, assignment_source: 'contact_activation', activated_email: email, activated_date: now,
      claim_pin: null, pin_attempts: 0, pin_locked_until: null, free_code_digest: null, free_code_expires_at: null, free_code_attempts: 0, free_code_locked_until: null,
      // Keep the verified email binding on this paid card for authenticated attachment later.
      free_code_email: email, ...(owner ? { owner_id: owner.id, assigned_at: now } : {}), ...(profile ? { assigned_profile_id: profile.id, assigned_username: profile.username } : {}),
    } });
    if (activated?.updated !== 1) return conflict();
    await logCardEvent(sr, { card: { ...card, owner_id: owner?.id }, actorId: owner?.id || '', action: 'contact_activation', outcome: 'success', detail: 'email_verified' });
    return Response.json({ ok: true, status: 'active', card_url: cardTapUrl(code), profile_url: publicProfile(profile), attached: Boolean(owner), email_activated: true });
  } catch (error) {
    if (error.status === 429) return fail('Too many requests. Try again in a minute.', 429, 60);
    return fail('Unable to complete email activation right now. Please try again.', 500);
  }
}