import { secrets } from "base44:runtime";

export const PREMIUM_PRODUCT_ID = "premium_monthly";
export const PREMIUM_PRICE = "10.00";

export function paymentConfig() {
  const apiKey = secrets.get("WIX_PAYMENTS_API_KEY");
  const siteId = secrets.get("WIX_PAYMENTS_SITE_ID");
  if (!apiKey || !siteId) throw new Error("Base44 Payments is not configured");
  return { apiKey, siteId };
}

export function appUrl(req: Request) {
  const value = req.headers.get("X-Base44-App-Url") || secrets.get("WIX_CHECKOUT_APP_URL");
  if (!value || !/^https:\/\//.test(value)) throw new Error("Missing Base44 Payments return URL");
  return value.replace(/\/$/, "");
}

export async function wixRequest(path: string, init: RequestInit = {}) {
  const { apiKey, siteId } = paymentConfig();
  const response = await fetch(`https://www.wixapis.com${path}`, {
    ...init,
    headers: { Authorization: apiKey, "wix-site-id": siteId, ...(init.headers || {}) },
    signal: AbortSignal.timeout(10000),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body?.message || "Base44 Payments request failed");
  return body;
}

export function premiumCheckoutPayload(returnUrl: string, customerInfo: any) {
  return {
    cart: {
      items: [{
        name: "BaddieLink Premium",
        quantity: 1,
        price: PREMIUM_PRICE,
        subscriptionInfo: {
          subscriptionSettings: { frequency: "MONTH", interval: 1, autoRenewal: true },
          title: "BaddieLink Premium",
          description: "Monthly BaddieLink Premium membership",
        },
      }],
      customerInfo,
    },
    callbackUrls: {
      postFlowUrl: `${returnUrl}/dashboard?billing=returned`,
      thankYouPageUrl: `${returnUrl}/billing/thank-you`,
    },
  };
}