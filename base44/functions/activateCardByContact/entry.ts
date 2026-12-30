import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { cardOrgStrict, ORG_ID } from '../../shared/cardActivation.ts';
import { cardTapUrl, canonicalProfileUrl } from '../../shared/profileUrls.ts';

// Profile setup for an active card already attached to the signed-in account.

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    if (!body?.profile_id) return Response.json({ error: 'Open your card link to activate it by email.' }, { status: 410 });
    const code = String(body.card_code || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{6,24}$/.test(code)) {
      return Response.json({ error: 'This card link is incomplete.' }, { status: 400 });
    }

    const sr = base44.asServiceRole;
    const cards = await sr.entities.NfcCard.filter({ card_code: code });
    const card = cards.length === 1 ? cards[0] : null;
    if (!card || !cardOrgStrict(card)) {
      return Response.json({ error: "This isn't a BaddieLink card." }, { status: 404 });
    }

    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));

    // Step two: the card is already active and its new owner is adding the
    // profile the card should open.
    if (body.profile_id) {
      if (!user) return Response.json({ error: 'Sign in to finish your profile.' }, { status: 401 });
      if (card.owner_id !== user.id || card.status !== 'active' || !card.claimed) return Response.json({ error: 'This active card is not linked to your account.' }, { status: 403 });
      const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
      const profile = profiles.find((p) => p.id === body.profile_id && (!p.organization_id || p.organization_id === ORG_ID));
      if (!profile) return Response.json({ error: 'Choose a profile you own.' }, { status: 409 });
      const saved = await sr.entities.NfcCard.updateMany({ id: card.id, owner_id: user.id, status: 'active', claimed: true }, { $set: { assigned_profile_id: profile.id, assigned_username: profile.username } });
      if (saved?.updated !== 1) return Response.json({ error: 'This card changed. Open its link and try again.' }, { status: 409 });
      return Response.json({
        ok: true,
        status: 'active',
        card_code: card.card_code,
        card_url: cardTapUrl(card.card_code),
        username: profile.username,
        profile_url: canonicalProfileUrl(profile.username),
      });
    }

    return Response.json({ error: 'Choose a profile you own.' }, { status: 400 });
  } catch (error) {
    if (error.status === 429) {
      const { headers } = error.originalError?.response ?? error.response ?? error;
      return Response.json({ error: error.message }, { status: 429, headers: { 'Retry-After': headers?.get?.('retry-after') ?? '60' } });
    }
    return Response.json({ error: 'Unable to activate this card right now.' }, { status: 500 });
  }
}