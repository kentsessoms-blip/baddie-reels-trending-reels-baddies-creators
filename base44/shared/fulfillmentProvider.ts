// FulfillmentProvider — a swappable adapter layer between Baddie.Cards and the
// physical card factory. The active provider is chosen by secrets:
//   FULFILLMENT_PROVIDER_URL + FULFILLMENT_PROVIDER_API_KEY
// When those are absent, a mock provider simulates order acceptance so the
// platform runs end-to-end. To switch factories (Printags -> a US factory, etc.),
// set the two secrets and point them at the new provider's API — no app rebuild.
//
// The app surface never references a factory by name; it only calls submitOrder /
// getOrderStatus below.

import { secrets } from "base44:runtime";

export function genCardCode(prefix = "BAD", len = 5) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const body = Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return prefix + body;
}

export async function submitOrder(order) {
  const base = secrets.get("FULFILLMENT_PROVIDER_URL");
  const environment = secrets.get("FULFILLMENT_ENVIRONMENT");
  if (order?.environment !== "sandbox") throw new Error("Only sandbox fulfillment is enabled");
  if (base && environment !== "sandbox") throw new Error("External fulfillment requires FULFILLMENT_ENVIRONMENT=sandbox");
  if (!base) {
    // Mock factory: accept the order and return a provider reference.
    return {
      provider_order_id: "MOCK-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
      status: "received",
    };
  }
  const key = secrets.get("FULFILLMENT_PROVIDER_API_KEY");
  const res = await fetch(base.replace(/\/$/, "") + "/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + (key || "") },
    body: JSON.stringify(order),
  });
  if (!res.ok) throw new Error("Fulfillment provider error " + res.status);
  const data = await res.json();
  return { provider_order_id: data.id || data.order_id || "", status: data.status || "received" };
}

export async function getOrderStatus(providerOrderId) {
  const base = secrets.get("FULFILLMENT_PROVIDER_URL");
  if (!base) return { status: "received" };
  const key = secrets.get("FULFILLMENT_PROVIDER_API_KEY");
  const res = await fetch(base.replace(/\/$/, "") + "/orders/" + providerOrderId, {
    headers: { Authorization: "Bearer " + (key || "") },
  });
  if (!res.ok) throw new Error("Fulfillment provider error " + res.status);
  return res.json();
}

// Tier → Printags model mapping. Validated at runtime against GET /models.
// NO metal mapping — Printags does not sell metal cards.
const TIER_MODEL_MAP: Record<string, string> = {
  'qr': 'pvccard_white',
  'classic-nfc': 'ntag424_pvccard_white',
  'custom-nfc': 'ntag424_pvccard_white',
  'diamond': 'ntag424_pvccard_white',
  'premium-nfc': 'ntag424_pvccard_white',
};

export function getTierModelId(tier: string): string {
  return TIER_MODEL_MAP[tier] || '';
}

// Map a provider status string to our CardOrder.status enum.
export function mapProviderStatus(providerStatus: string): string {
  const s = (providerStatus || "").toLowerCase();
  if (s.includes("cancel")) return "cancelled";
  if (s.includes("deliver")) return "delivered";
  if (s.includes("ship")) return "shipped";
  if (s.includes("product") || s.includes("progress") || s.includes("making")) return "production";
  if (s.includes("received") || s.includes("accept") || s.includes("new")) return "received";
  return "production";
}