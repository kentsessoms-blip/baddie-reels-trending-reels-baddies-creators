import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { waitUntil } from 'base44:runtime';
import { canonicalProfileUrl, profileSetupUrl, cardTapUrl } from '../../shared/profileUrls.ts';
import { cardOrgOk } from '../../shared/cardActivation.ts';

// Resolves one card tap: unclaimed → activation page, contact-activated → profile
// setup, owned → the member's current profile.
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const code = (body?.code || "").trim();
    const referrer = body?.referrer || "";
    const source = body?.source === "qr" ? "qr" : "nfc";
    if (!code) return Response.json({ error: "missing_code" }, { status: 400 });

    const cards = await base44.asServiceRole.entities.NfcCard.filter({ card_code: code });
    const card = cards.length === 1 ? cards[0] : null;
    if (!card || !cardOrgOk(card)) return Response.json({ error: "not_found" }, { status: 404 });
    // Free giveaway cards have no secret: an unclaimed one always opens the
    // activation page, and a claimed one always opens its member's profile.
    if (card.batch_type === "free" && !card.owner_id && !card.claimed) {
      if (!["active", "pending"].includes(card.status)) return Response.json({ error: "inactive" }, { status: 403 });
      return Response.json({ unclaimed: true, activation: "free", card_code: code });
    }
    if (!card.owner_id && !card.claimed && card.claim_pin && ["active", "pending"].includes(card.status)) return Response.json({ unclaimed: true, activation: "email", card_code: code, requires_slip: Boolean(card.recipient_email || card.recipient_phone) });
    const emailActivated = card.batch_type !== 'free' && card.assignment_source === 'contact_activation' && Boolean(card.activated_email && card.free_code_email === card.activated_email);
    if (card.status === "active" && card.claimed && (!card.owner_id || (emailActivated && !card.assigned_profile_id))) return Response.json({ contact_active: true, email_activated: emailActivated, card_code: code, card_url: cardTapUrl(code) });
    // Pre-assigned to a buyer account and awaiting username activation. Nothing
    // about the owner is disclosed; only that owner can activate it.
    if (card.owner_id && card.status === "pending") return Response.json({ activation_required: true, activation: "preassigned", card_code: code });
    if (card.status !== "active") return Response.json({ error: "inactive" }, { status: 403 });
    if (!card.owner_id) return Response.json({ error: "inactive" }, { status: 403 });

    // Resolve the owner's CURRENT profile by the stable profile id stored on
    // the card (not the stale username), so renaming the handle never strands
    // an already-issued card. Fall back to a username lookup for legacy cards.
    let profile = null;
    if (card.assigned_profile_id) {
      try { profile = await base44.asServiceRole.entities.BaddieProfile.get(card.assigned_profile_id); } catch (e) {}
    }
    if (!profile && !card.assigned_profile_id && card.assigned_username) {
      try {
        const found = await base44.asServiceRole.entities.BaddieProfile.filter({ username: card.assigned_username });
        profile = found[0];
      } catch (e) {}
    }
    if (!profile || profile.created_by_id !== card.owner_id || (profile.organization_id && profile.organization_id !== 'baddietap')) {
      // A card claimed by a brand-new account has no profile yet: send the
      // member to profile setup rather than to a dead end.
      if (card.batch_type === 'free' || !card.assigned_profile_id) return Response.json({ setup_required: true, setup_url: profileSetupUrl() });
      return Response.json({ error: "no_profile" }, { status: 404 });
    }

    // Respect visibility: never disclose a private or paused profile from a tap.
    const visibility = profile.visibility || (profile.is_private ? "private" : "public");

    const recordTap = () => waitUntil(Promise.all([
      base44.asServiceRole.entities.CardTap.create({
        card_id: card.id,
        profile_id: profile.id,
        owner_id: card.owner_id || "",
        referrer,
        source
      }),
      base44.asServiceRole.entities.NfcCard.update(card.id, {
        tap_count: (card.tap_count || 0) + 1,
        last_tapped: new Date().toISOString()
      })
    ]));

    if (visibility !== "public") {
      recordTap();
      return Response.json({ error: "profile_unavailable" }, { status: 403 });
    }

    recordTap();
    return Response.json({ username: profile.username, profile_url: canonicalProfileUrl(profile.username) + "?source=" + source });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}