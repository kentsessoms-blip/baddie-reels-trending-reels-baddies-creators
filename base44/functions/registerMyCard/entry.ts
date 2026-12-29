import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { newCode, safeCard } from '../../shared/claimPin.ts';
import { cardTapUrl } from '../../shared/profileUrls.ts';

// Self-registration of a blank NFC card a member already owns.
// This is NOT product fulfillment: no order is created, no charge is taken,
// no shipment is triggered and no order is marked delivered. The member
// programs the issued permanent URL onto their own chip afterwards.
const ORGANIZATION_ID = 'baddietap';
const MAX_SELF_REGISTERED = 20;

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Sign in to register a card.' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const profileId = String(body.profile_id || '').trim();
    const nickname = String(body.nickname || '').trim().slice(0, 80);
    const idempotencyKey = String(body.idempotency_key || '').trim().slice(0, 80);

    // Idempotency: a repeated submission (double-click, retry) returns the
    // already-created card instead of minting a second one.
    if (idempotencyKey) {
      const existing = await base44.asServiceRole.entities.NfcCard.filter({ owner_id: user.id, idempotency_key: idempotencyKey });
      if (existing[0]) return Response.json({ card: safeCard(existing[0]), tap_url: cardTapUrl(existing[0].card_code) });
    }

    // The member must own the chosen profile. Reuse the proven ownership
    // pattern from createBlankBaddieLink rather than trusting a raw id.
    if (!profileId) return Response.json({ error: 'Choose a profile for this card.' }, { status: 400 });
    const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
    const profile = profiles.find((p: any) => p.id === profileId && p.created_by_id === user.id && (!p.organization_id || p.organization_id === 'baddietap'));
    if (!profile) return Response.json({ error: 'Choose a profile you own.' }, { status: 404 });

    // Rate limit: cap self-registered cards per member.
    const owned = await base44.asServiceRole.entities.NfcCard.filter({ owner_id: user.id, registration_source: 'self_registered' }, '-created_date', 200);
    if (owned.length >= MAX_SELF_REGISTERED) {
      return Response.json({ error: `You've reached the ${MAX_SELF_REGISTERED}-card limit. Contact support to register more.` }, { status: 429 });
    }

    // Mint a cryptographically random, unique card code.
    let code: string | null = null;
    for (let i = 0; i < 5; i++) {
      const candidate = newCode();
      if (!(await base44.asServiceRole.entities.NfcCard.filter({ card_code: candidate }))[0]) { code = candidate; break; }
    }
    if (!code) return Response.json({ error: 'Please try again.' }, { status: 503 });

    const card = await base44.asServiceRole.entities.NfcCard.create({
      card_code: code,
      owner_id: user.id,
      assigned_profile_id: profile.id,
      assigned_username: profile.username,
      nickname: nickname || 'My Baddie Card',
      status: 'active',
      claimed: true,
      design: 'blank-tag',
      organization_id: ORGANIZATION_ID,
      registration_source: 'self_registered',
      assignment_source: 'self_registered',
      assigned_at: new Date().toISOString(),
      programming_state: 'url_ready',
      activated_date: new Date().toISOString(),
      idempotency_key: idempotencyKey || undefined,
    });

    return Response.json({ card: safeCard(card), tap_url: cardTapUrl(code) });
  } catch (error) {
    return Response.json({ error: 'Unable to register your card right now.' }, { status: 500 });
  }
}