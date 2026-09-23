import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { waitUntil } from 'base44:runtime';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const code = (body?.code || "").trim();
    const referrer = body?.referrer || "";
    const source = body?.source === "qr" ? "qr" : "nfc";
    if (!code) return Response.json({ error: "missing_code" }, { status: 400 });

    const cards = await base44.asServiceRole.entities.NfcCard.filter({ card_code: code });
    const card = cards[0];
    if (!card) return Response.json({ error: "not_found" }, { status: 404 });
    if (card.status !== "active") return Response.json({ error: "inactive", status: card.status }, { status: 403 });

    let username = card.assigned_username;
    if (!username && card.assigned_profile_id) {
      try {
        const profile = await base44.asServiceRole.entities.BaddieProfile.get(card.assigned_profile_id);
        username = profile?.username;
      } catch (e) {}
    }
    if (!username) return Response.json({ error: "no_profile" }, { status: 404 });

    // Record the tap + bump counters after the response is sent.
    waitUntil(Promise.all([
      base44.asServiceRole.entities.CardTap.create({
        card_id: card.id,
        profile_id: card.assigned_profile_id || "",
        owner_id: card.owner_id || "",
        referrer,
        source
      }),
      base44.asServiceRole.entities.NfcCard.update(card.id, {
        tap_count: (card.tap_count || 0) + 1,
        last_tapped: new Date().toISOString()
      })
    ]));

    return Response.json({ username, profile_url: "https://baddie.id/" + username });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}