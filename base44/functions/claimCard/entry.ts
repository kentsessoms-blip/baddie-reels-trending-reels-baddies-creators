import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { pinDigest, safeCard } from '../../shared/claimPin.ts';
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Sign in to claim your BaddieLink.' }, { status: 401 });
    const body = await req.json();
    const code = String(body.card_code || '').trim().toUpperCase();
    const pin = String(body.pin || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{6,24}$/.test(code) || !/^[A-F0-9]{32}$/.test(pin)) return Response.json({ error: 'Invalid code or PIN.' }, { status: 400 });
    const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
    const profile = body.profile_id ? profiles.find((p: any) => p.id === body.profile_id) : profiles[0];
    if (!profile) return Response.json({ error: 'Choose a profile you own.' }, { status: 409 });
    const cards = await base44.asServiceRole.entities.NfcCard.filter({ card_code: code });
    const card = cards[0];
    const invalid = () => Response.json({ error: 'This BaddieLink cannot be claimed with that code and PIN.' }, { status: 403 });
    if (!card || card.owner_id || card.claimed || !card.claim_pin || !['pending','active'].includes(card.status)) return invalid();
    if (card.pin_locked_until && new Date(card.pin_locked_until).getTime() > Date.now()) return invalid();
    const digest = await pinDigest(code, pin);
    if (digest !== card.claim_pin) {
      const attempts = (card.pin_attempts || 0) + 1;
      await base44.asServiceRole.entities.NfcCard.update(card.id, { pin_attempts: attempts >= 5 ? 0 : attempts, pin_locked_until: attempts >= 5 ? new Date(Date.now() + 30 * 60 * 1000).toISOString() : null });
      return invalid();
    }
    // Re-read before assignment to avoid accepting a claim after another request finished.
    const latest = await base44.asServiceRole.entities.NfcCard.get(card.id);
    if (latest.owner_id || latest.claimed || latest.claim_pin !== digest) return invalid();
    const updated = await base44.asServiceRole.entities.NfcCard.update(card.id, { owner_id: user.id, assigned_profile_id: profile.id, assigned_username: profile.username, status: 'active', claimed: true, claim_pin: null, pin_attempts: 0, pin_locked_until: null, activated_date: new Date().toISOString() });
    return Response.json({ card: safeCard(updated) });
  } catch (error) { return Response.json({ error: 'Unable to claim BaddieLink right now.' }, { status: 500 }); }
}