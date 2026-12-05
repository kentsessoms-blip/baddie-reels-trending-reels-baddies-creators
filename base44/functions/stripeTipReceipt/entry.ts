import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";

// The viewer's own receipt for a tip. The Stripe Checkout session id is the only
// key: it is unguessable, it is shown to nobody but the buyer, and only the
// summary of that one payment is returned.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const sessionId = String(body.session_id || "").trim();

    if (!/^cs_(test|live)_[A-Za-z0-9_]+$/.test(sessionId)) {
      return Response.json({ error: "A valid payment reference is required." }, { status: 400 });
    }

    const rows = await base44.asServiceRole.entities.CreatorTipPayment.filter({ checkout_session_id: sessionId }, "-created_date", 1);
    const tip = rows[0];
    if (!tip) return Response.json({ error: "No receipt was found for that payment." }, { status: 404 });

    return Response.json({
      receipt: {
        creator_username: tip.creator_username || "",
        amount_cents: Number(tip.amount_cents || 0),
        currency: tip.currency || "usd",
        status: tip.status || "pending",
        message: tip.message || "",
        receipt_url: tip.receipt_url || "",
        paid_at: tip.paid_at || "",
        mode: tip.mode || "test",
      },
    });
  } catch (error) {
    console.error("Tip receipt failed", { message: error?.message });
    return Response.json({ error: "Unable to load that receipt." }, { status: 500 });
  }
}