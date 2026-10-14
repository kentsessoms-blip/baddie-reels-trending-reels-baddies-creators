import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { cardTapUrl } from '../../shared/profileUrls.ts';
import { qrPngDataUrl } from '../../shared/nfcQr.ts';

const MAX_PER_CALL = 250;

// Admin-only: server-generated PNG QR codes for existing products. Each QR
// encodes only that product's permanent /t/ URL — never a member's socials,
// phone number or any other changeable detail.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const body = await req.json().catch(() => ({}));
    const requested = (Array.isArray(body.card_codes) ? body.card_codes : [])
      .map((c) => String(c || '').trim().toUpperCase())
      .filter(Boolean)
      .slice(0, MAX_PER_CALL);
    if (!requested.length) return Response.json({ error: 'No products selected.' }, { status: 400 });

    const page = await base44.asServiceRole.entities.NfcCard.filter(
      { card_code: { $in: requested } },
      { limit: MAX_PER_CALL }
    );
    const qrs = [];
    for (const card of page.items || []) {
      const tap_url = cardTapUrl(card.card_code);
      qrs.push({ card_code: card.card_code, tap_url, qr_png: await qrPngDataUrl(tap_url) });
    }
    return Response.json({ qrs });
  } catch (error) {
    return Response.json({ error: error.message || 'Unable to build QR codes.' }, { status: 500 });
  }
}