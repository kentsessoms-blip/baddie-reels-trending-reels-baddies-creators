import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { secrets } from 'base44:runtime';

// Public catalog endpoint. Returns the single Baddie Tap Card.
// Price is admin-configured via the BADDIE_TAP_CARD_PRICE_CENTS secret.
// While unset, price_cents is null and checkout is blocked server-side.
export default async function(req: Request): Promise<Response> {
  const priceCents = Number(secrets.get('BADDIE_TAP_CARD_PRICE_CENTS') || 0);
  return Response.json({
    name: 'Baddie Tap Card',
    description: 'Black PVC NFC card with hot-pink Baddie branding, printed QR + NFC chip.',
    tier: 'baddie-tap',
    template: 'baddie-tap-card',
    price_cents: priceCents > 0 ? priceCents : null,
  });
}