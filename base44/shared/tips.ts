import { wixRequest } from "./base44Payments.ts";

// One-time creator tips, paid through the same Base44 Payments account the app
// already uses for Premium. Prices are built here, server-side, so a client can
// never name its own amount.

export const TIP_MIN_CENTS = 100;
export const TIP_MAX_CENTS = 50000;
export const TIP_MAX_MESSAGE = 200;
export const TIP_CURRENCY = "USD";

export function tipAmountDecimal(cents: number): string {
  return (Math.round(Number(cents) || 0) / 100).toFixed(2);
}

/** A whole number of cents inside the allowed range, or null. */
export function normalizeTipCents(value: unknown): number | null {
  const cents = Number(value);
  if (!Number.isInteger(cents)) return null;
  if (cents < TIP_MIN_CENTS || cents > TIP_MAX_CENTS) return null;
  return cents;
}

export function tipProductName(username: string): string {
  const handle = String(username || "creator").replace(/^@/, "").slice(0, 60);
  return `Tip for @${handle}`;
}

export function tipCheckoutPayload(
  returnUrl: string,
  { username, cents, customerInfo }: { username: string; cents: number; customerInfo?: any },
) {
  const creatorUrl = `${returnUrl}/reels-tv/creator/${encodeURIComponent(String(username || ""))}`;
  return {
    cart: {
      items: [{ name: tipProductName(username), quantity: 1, price: tipAmountDecimal(cents) }],
      ...(customerInfo ? { customerInfo } : {}),
    },
    callbackUrls: {
      // "Continue browsing" returns to the creator page with no claim attached.
      postFlowUrl: creatorUrl,
      thankYouPageUrl: `${creatorUrl}?tip=received`,
    },
  };
}

export async function constructTipCheckout(
  returnUrl: string,
  options: { username: string; cents: number; customerInfo?: any },
) {
  const result = await wixRequest("/payments/platform/v1/checkout-sessions/construct", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(tipCheckoutPayload(returnUrl, options)),
  });
  const session = result?.checkoutSession;
  if (!session?.id || !session?.redirectUrl) throw new Error("Base44 Payments did not return a checkout session");
  return session as { id: string; redirectUrl: string };
}

/**
 * A tip is confirmed only by an approved, paid order whose total matches, to the
 * cent, the amount this app recorded when it created the checkout — in the same
 * currency. Anything else leaves the tip pending.
 */
export function tipPaymentMatches(order: any, tip: any): boolean {
  if (!order) return false;
  if (order.status !== "APPROVED" || order.paymentStatus !== "PAID") return false;
  const paidCents = Math.round(Number(order.priceSummary?.total?.amount) * 100);
  if (!Number.isFinite(paidCents) || paidCents !== Number(tip?.amount_cents)) return false;
  const currency = String(order.currency || "").toUpperCase();
  return !!currency && currency === String(tip?.currency || TIP_CURRENCY).toUpperCase();
}