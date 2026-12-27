import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { newCode, safeCard } from '../../shared/claimPin.ts';
import { cardTapUrl } from '../../shared/profileUrls.ts';
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
    if (!profiles[0]) return Response.json({ error: 'Create your BaddiePage first.' }, { status: 409 });
    const existing = await base44.entities.NfcCard.filter({ owner_id: user.id }, '-created_date', 100);
    if (existing.filter(c => c.design === 'blank-tag').length >= 20) return Response.json({ error: 'Blank tag limit reached.' }, { status: 429 });
    let code;
    for (let i = 0; i < 5; i++) { const candidate = newCode(); if (!(await base44.asServiceRole.entities.NfcCard.filter({ card_code: candidate }))[0]) { code = candidate; break; } }
    if (!code) return Response.json({ error: 'Please try again.' }, { status: 503 });
    const card = await base44.asServiceRole.entities.NfcCard.create({ organization_id: 'baddietap', registration_source: 'self_registered', assignment_source: 'self_registered', programming_state: 'url_ready', card_code: code, owner_id: user.id, assigned_profile_id: profiles[0].id, assigned_username: profiles[0].username, claimed: true, status: 'active', nickname: 'Blank NFC tag', design: 'blank-tag', activated_date: new Date().toISOString() });
    return Response.json({ card: safeCard(card), tap_url: cardTapUrl(code) });
  } catch (error) { return Response.json({ error: 'Could not create your BaddieLink.' }, { status: 500 }); }
}