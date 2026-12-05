import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import { appUrl } from "../../shared/base44Payments.ts";
import {
  TIP_CURRENCY,
  TIP_MAX_MESSAGE,
  constructTipCheckout,
  normalizeTipCents,
} from "../../shared/tips.ts";

// Starts a one-time tip to a creator. The client sends only the creator handle,
// the amount in cents and an optional note; the creator, the price and the
// currency are all resolved here. Checkout itself is public: a fan can tip
// without an account, and the payment page collects their details.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    const body = await req.json().catch(() => ({}));

    const username = String(body?.username || "").replace(/^@/, "").trim().toLowerCase();
    if (!username) return Response.json({ error: "Choose a creator to tip." }, { status: 400 });

    const cents = normalizeTipCents(body?.amount_cents);
    if (!cents) return Response.json({ error: "Tips must be between $1 and $500." }, { status: 400 });

    const message = String(body?.message || "").trim().slice(0, TIP_MAX_MESSAGE);

    const profiles = await base44.asServiceRole.entities.BaddieProfile.filter({ username }, "-created_date", 1);
    const profile = profiles[0];
    if (!profile?.created_by_id || profile.visibility === "private") {
      return Response.json({ error: "That creator can't receive tips right now." }, { status: 404 });
    }
    if (user?.id && user.id === profile.created_by_id) {
      return Response.json({ error: "You can't tip your own profile." }, { status: 400 });
    }

    const customerInfo = user
      ? {
          email: user.email || undefined,
          firstName: String(user.full_name || "").split(" ")[0] || undefined,
          lastName: String(user.full_name || "").split(" ").slice(1).join(" ") || undefined,
        }
      : undefined;

    const session = await constructTipCheckout(appUrl(req), {
      username: profile.username,
      cents,
      customerInfo,
    });

    await base44.asServiceRole.entities.CreatorTip.create({
      profile_id: profile.id,
      creator_user_id: profile.created_by_id,
      creator_username: profile.username,
      tipper_user_id: user?.id || "",
      tipper_display_name: user?.full_name || "",
      amount_cents: cents,
      currency: TIP_CURRENCY,
      message,
      status: "pending",
      checkout_session_id: session.id,
    });

    return Response.json({ redirectUrl: session.redirectUrl });
  } catch (error) {
    console.error("Creator tip checkout failed", { message: error?.message });
    return Response.json({ error: error?.message || "Unable to start the tip" }, { status: 500 });
  }
}