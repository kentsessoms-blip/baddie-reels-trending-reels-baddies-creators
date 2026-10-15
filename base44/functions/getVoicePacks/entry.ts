import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { VOICE_PACKS } from '../../shared/voicePacks.ts';

// Returns the active voice minute top-up packs available for purchase, sorted
// by price ascending. VoiceMinutePack RLS is admin-only, so this function is
// the only way a signed-in member can see purchasable packs.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // Merge DB-stored packs with the server-authoritative definitions. A pack
    // is only purchasable when its DB row is status=available AND its SKU is in
    // the server map (price comes from the server, never the DB row alone).
    const rows = await base44.asServiceRole.entities.VoiceMinutePack.filter(
      { status: 'available', organization_id: 'baddietap' },
      'price_cents',
      20
    );
    const dbPacks = rows || [];
    const packs = dbPacks
      .map((row: any) => {
        const def = VOICE_PACKS[String(row.sku || '').toLowerCase()];
        if (!def) return null;
        return {
          sku: def.sku,
          label: row.label || def.label,
          minutes: def.minutes,
          price_cents: def.price_cents,
          price_display: `$${(def.price_cents / 100).toFixed(2)}`,
          popular: !!row.popular || def.popular,
        };
      })
      .filter(Boolean)
      .sort((a: any, b: any) => a.price_cents - b.price_cents);

    return Response.json({ packs });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}