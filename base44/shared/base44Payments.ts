import { secrets } from "base44:runtime";
import { membershipLaunchEnabled } from "./membershipCatalog.ts";

export const PREMIUM_PRODUCT_ID = "premium_monthly";
export const PREMIUM_PRICE = "10.00";

export function membershipsEnabled() {
  return membershipLaunchEnabled(secrets.get("MEMBERSHIP_V2_ENABLED"), !!(
    secrets.get("WIX_PAYMENTS_API_KEY") && secrets.get("WIX_PAYMENTS_SITE_ID") &&
    secrets.get("WIX_CHECKOUT_WEBHOOK_PUBLIC_KEY")
  ));
}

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

export function premiumCheckoutPayload(returnUrl: string, customerInfo: any, plan?: { name: string; amount: number; interval: string }) {
  const title = plan?.name || "BaddieLink Premium";
  return {
    cart: {
      items: [{
        name: title,
        quantity: 1,
        price: plan ? (plan.amount / 100).toFixed(2) : PREMIUM_PRICE,
        subscriptionInfo: {
          subscriptionSettings: { frequency: plan?.interval === "year" ? "YEAR" : "MONTH", interval: 1, autoRenewal: true },
          title,
          description: title + " membership; renews until canceled",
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