import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { newCode, newPin, pinDigest, safeCard } from '../../shared/claimPin.ts';
import { canonicalProfileUrl } from '../../shared/profileUrls.ts';
import { ORG_ID, cardOrgOk, logCardEvent } from '../../shared/cardActivation.ts';
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const { card_id, action, value } = await req.json();
    if (!card_id) return Response.json({ error: 'Card is required.' }, { status: 400 });
    const card = await base44.asServiceRole.entities.NfcCard.get(String(card_id));
    if (!card || !cardOrgOk(card) || (card.owner_id !== user.id && user.role !== 'admin')) return Response.json({ error: 'Not found' }, { status: 404 });
    const actorRole = card.owner_id === user.id ? 'member' : 'admin';
    const audit = (c, detail = '') => logCardEvent(base44.asServiceRole, { card: c, actorId: user.id, actorRole, action, outcome: 'success', detail });
    let patch = {};
    if (['lost','replaced'].includes(card.status) && ['enable','reassign','detach','reissuePin','adminAssign','confirm_tap'].includes(action)) return Response.json({ error: 'Retired devices cannot be reactivated or reassigned.' }, { status: 409 });
    if (action === 'rename') patch = { nickname: String(value || '').trim().slice(0, 80) || card.nickname };
    else if (action === 'disable' && card.status === 'active') patch = { status: 'disabled', deactivated_date: new Date().toISOString() };
    else if (action === 'enable' && card.status === 'disabled') patch = { status: 'active', deactivated_date: null };
    else if (action === 'lost' && ['active','disabled'].includes(card.status)) patch = { status: 'lost', deactivated_date: new Date().toISOString() };
    else if (action === 'reassign' && card.owner_id === user.id) {
      const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
      const target = profiles.find(p => p.id === value);
      if (!target) return Response.json({ error: 'Profile not found' }, { status: 403 });
      patch = { assigned_profile_id: target.id, assigned_username: target.username };
    } else if (action === 'replace' && card.owner_id === user.id && card.organization_id === ORG_ID && card.registration_source === 'self_registered' && !['requested','reviewed'].includes(card.replacement_request_status) && ['active','disabled','lost'].includes(card.status)) {
      let code;
      for (let i = 0; i < 5; i++) { const candidate = newCode(); if (!(await base44.asServiceRole.entities.NfcCard.filter({ card_code: candidate }))[0]) { code = candidate; break; } }
      if (!code) return Response.json({ error: 'Try again.' }, { status: 503 });
      const replacement = await base44.asServiceRole.entities.NfcCard.create({ card_code: code, owner_id: user.id, assigned_profile_id: card.assigned_profile_id, assigned_username: card.assigned_username, nickname: (card.nickname || 'BaddieLink') + ' replacement', status: 'active', claimed: true, design: 'blank-tag', organization_id: card.organization_id || 'baddietap', registration_source: card.registration_source || 'self_registered', programming_state: 'url_ready' });
      await base44.asServiceRole.entities.NfcCard.update(card.id, { status: 'replaced', replaced_by: replacement.id });
      await audit(card, `replaced_by:${replacement.id}`);
      return Response.json({ card: safeCard(replacement) });
    } else if (action === 'detach' && card.owner_id === user.id && card.status !== 'lost' && card.status !== 'replaced') {
      // Detached physical links cannot be reclaimed until an admin privately issues a new PIN.
      patch = { owner_id: null, assigned_profile_id: null, assigned_username: null, claim_pin: null, claimed: false, status: 'pending', deactivated_date: new Date().toISOString() };
    } else if (action === 'reissuePin' && user.role === 'admin' && !card.owner_id) {
      const pin = newPin();
      patch = { claim_pin: await pinDigest(card.card_code, pin), claimed: false, status: 'active', pin_attempts: 0, pin_locked_until: null };
      await base44.asServiceRole.entities.NfcCard.update(card.id, patch);
      await audit(card);
      return Response.json({ pin });
    } else if (action === 'adminAssign' && user.role === 'admin' && !card.owner_id) {
      const profiles = await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: String(value || '') });
      if (!profiles[0]) return Response.json({ error: 'Profile not found' }, { status: 404 });
      patch = { owner_id: value, assigned_profile_id: profiles[0].id, assigned_username: profiles[0].username, claimed: true, claim_pin: null, assignment_source: 'admin_account', assigned_at: new Date().toISOString(), status: 'active', organization_id: card.organization_id || 'baddietap' };
    } else if (action === 'confirm_tap' && card.owner_id === user.id) {
      // Member-confirmed physical tap test. Recorded as user-confirmed only —
      // never as independently verified by BaddieLink.
      patch = { programming_state: 'user_confirmed', user_confirmed_tap_at: new Date().toISOString() };
    } else if (action === 'test_link' && card.owner_id === user.id) {
      // Routing check only — does not test hardware encoding and does not
      // record a tap. Resolves the same way a real visitor tap would.
      if (card.status !== 'active') return Response.json({ error: 'Card is not active.' }, { status: 400 });
      let profile = null;
      if (card.assigned_profile_id) { try { profile = await base44.asServiceRole.entities.BaddieProfile.get(card.assigned_profile_id); } catch (e) {} }
      if (!profile) return Response.json({ error: 'This card has no profile assigned.' }, { status: 404 });
      const visibility = profile.visibility || (profile.is_private ? 'private' : 'public');
      if (visibility !== 'public') return Response.json({ error: 'Profile is private — visitors will not be redirected.' }, { status: 403 });
      return Response.json({ ok: true, profile_url: canonicalProfileUrl(profile.username) + '?source=test' });
    } else return Response.json({ error: 'Action unavailable' }, { status: 400 });
    if (!card.organization_id) patch.organization_id = ORG_ID;
    const updated = await base44.asServiceRole.entities.NfcCard.update(card.id, patch);
    await audit(updated, action === 'reassign' ? `profile:${updated.assigned_profile_id}` : '');
    return Response.json({ card: safeCard(updated) });
  } catch (error) { return Response.json({ error: 'Unable to update BaddieLink.' }, { status: 500 }); }
}