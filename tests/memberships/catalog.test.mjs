import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { membershipCatalog, membershipCheckoutPlan, membershipLaunchEnabled, memberHasPaidPlan } from "../../base44/shared/membershipCatalog.ts";

const tier = membershipCatalog(true).tiers[1];
const month = tier.skus.month;
const year = tier.skus.year;

test("new membership prices and launch state are server-owned", () => {
  assert.equal(tier.monthly_cents, 999);
  assert.equal(tier.yearly_cents, 9900);
  assert.equal(membershipCheckoutPlan(month).amount, 999);
  assert.equal(membershipCheckoutPlan(year).amount, 9900);
  assert.equal(membershipCheckoutPlan(year).interval, "year");
  assert.equal(membershipCheckoutPlan(year).plan, "premium");
  assert.equal(membershipCheckoutPlan("premium_monthly"), null);
  assert.equal(membershipCheckoutPlan("member_elite_monthly"), null);
  assert.equal(membershipCheckoutPlan("__proto__"), null);
  assert.equal(membershipCatalog(true).tiers[2].available, false);
  assert.equal(membershipCatalog(true).tiers[2].monthly_cents, 2499);
  assert.equal(membershipCatalog(true).tiers[2].yearly_cents, 24900);
  assert.equal(membershipCatalog(false).tiers[1].available, false);
  assert.equal(membershipLaunchEnabled(undefined, true), false);
  assert.equal(membershipLaunchEnabled("true", false), false);
  assert.equal(membershipLaunchEnabled("true", true), true);
});

test("existing paid, comped and unresolved billing members cannot buy another plan", () => {
  assert.equal(memberHasPaidPlan({ subscription_plan: "free", is_pro: false }), false);
  for (const profile of [
    { subscription_plan: "premium" }, { membership_comped: true },
    { subscription_plan: "vip" }, { subscription_status: "past_due" },
    { subscription_status: "incomplete" }, { is_pro: true },
  ]) assert.equal(memberHasPaidPlan(profile), true);
});

// Use the actual endpoint source with a mocked SDK, runtime, and payment
// provider. This exercises the boundary without external network or billing.
const endpoint = new URL("../../base44/functions/create-checkout/entry.ts", import.meta.url);
const shared = new URL("../../base44/shared/", import.meta.url);
const isBadBoy = tier.name === "Pro";
async function fixture({ flag = "true", profile = { id: "profile", created_by_id: "user", subscription_plan: "free" }, purchases = [], guest = false, webhook = true } = {}) {
  const payloads = [], written = [];
  let handler;
  const env = {
    MEMBERSHIP_V2_ENABLED: flag,
    WIX_PAYMENTS_API_KEY: "fake", WIX_PAYMENTS_SITE_ID: "fake",
    WIX_CHECKOUT_API_KEY: "fake", WIX_CHECKOUT_SITE_ID: "fake",
    WIX_CHECKOUT_WEBHOOK_PUBLIC_KEY: webhook ? "fake" : "",
    WIX_CHECKOUT_APP_URL: "https://example.invalid",
  };
  const client = {
    auth: { me: async () => guest ? null : { id: "user", email: "fixture@example.invalid", full_name: "Fixture Creator" } },
    asServiceRole: { entities: {
      BaddieProfile: { filter: async () => profile ? [profile] : [] },
      Base44Purchase: { filter: async () => purchases, create: async (row) => { written.push(row); return { id: "purchase" }; } },
    } },
  };
  const cache = new Map();
  function loadModule(url) {
    if (cache.has(url.href)) return cache.get(url.href);
    const source = readFileSync(url, "utf8");
    const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
    const exports = {};
    cache.set(url.href,exports);
    const context = {
      exports, module: { exports }, console, Date, URL, Response, Request, AbortSignal,
      Deno: { env: { get: (key) => env[key] }, serve: (fn) => { handler = fn; } },
      fetch: async (input, options) => {
        assert.ok(String(input).includes("wixapis.com"));
        payloads.push(JSON.parse(options.body));
        return Response.json({ checkoutSession: { id: "session-fixture", redirectUrl: "https://payment.example.invalid" } });
      },
      require: (specifier) => {
        if (specifier.startsWith("npm:@base44/sdk")) return { createClientFromRequest: () => client };
        if (specifier === "base44:runtime") return { secrets: { get: (key) => env[key] } };
        if (specifier.endsWith("premiumPromo.ts")) return { loadPremiumPromo: async () => ({ active: false }) };
        if (specifier.endsWith("cardCheckout.ts")) return { CARD_PRODUCT_ID: "card_baddie_tap" };
        if (specifier.endsWith("membershipCatalog.ts")) return loadModule(new URL("membershipCatalog.ts", shared));
        if (specifier.endsWith("stripeConfig.ts")) return { SUBSCRIPTION_PLANS: { premium_monthly: { sku: "premium_monthly", name: "Current Premium", amount: 1000, interval: "month", offered: true }, premium_yearly: { sku: "premium_yearly", name: "Current annual Premium", amount: 9600, interval: "year", offered: true } } };
        if (specifier.endsWith("base44Payments.ts")) return loadModule(new URL("base44Payments.ts", shared));
        throw new Error("Unexpected import: " + specifier);
      },
    };
    vm.runInNewContext(output.outputText, context, { filename: url.pathname });
    return exports;
  }
  const loaded = loadModule(endpoint);
  const fn = isBadBoy ? handler : loaded.default;
  return {
    payloads, written,
    async submit(productId, extra = {}) {
      const request = new Request("https://example.invalid/api/checkout", { method: "POST", headers: { "X-Base44-App-Url": "https://example.invalid", "Content-Type": "application/json" }, body: JSON.stringify({ productId, ...extra }) });
      const response = await fn(request);
      return { status: response.status, data: await response.json() };
    },
  };
}

test("checkout launch switch and webhook configuration fail closed, Elite cannot be purchased", async () => {
  for (const options of [{ flag: "false" }, { webhook: false }]) {
    const f = await fixture(options);
    assert.equal((await f.submit(month)).status, 503);
    assert.equal(f.payloads.length, 0);
  }
  const f = await fixture();
  assert.equal((await f.submit("member_elite_monthly")).status, 400);
  assert.equal(f.payloads.length, 0);
});

test("new checkout does not accept a guest, missing profile, existing subscription, or unresolved purchase", async () => {
  for (const options of [
    { guest: true }, { profile: null }, { profile: { id: "profile", subscription_plan: "premium" } },
    { purchases: [{ status: "pending", productId: month, product_id: month }] },
  ]) {
    const f = await fixture(options);
    assert.ok([400, 401, 409].includes((await f.submit(month)).status));
    assert.equal(f.payloads.length, 0);
  }
});

test("monthly and yearly checkout persist the new SKU and ignore forged amounts", async () => {
  for (const [sku, price, frequency] of [[month, "9.99", "MONTH"], [year, "99.00", "YEAR"]]) {
    const f = await fixture();
    const res = await f.submit(sku, { amount: 0.01, price: "0.01" });
    assert.equal(res.status, 200);
    assert.equal(res.data.redirectUrl, "https://payment.example.invalid");
    const item = f.payloads[0].cart.items[0];
    assert.equal(item.price, price);
    assert.equal(item.subscriptionInfo.subscriptionSettings.frequency, frequency);
    assert.equal(item.subscriptionInfo.subscriptionSettings.autoRenewal, true);
    assert.equal(f.written.length, 1);
    assert.equal(f.written[0].product_id || f.written[0].productId, sku);
    assert.equal(f.written[0].status, "pending");
  }
});

test("old Premium checkout stays available before launch and is retired for new sales after launch", async () => {
  const prelaunch = await fixture({ flag: "false" });
  assert.equal((await prelaunch.submit("premium_monthly")).status, 200);
  assert.equal(prelaunch.payloads[0].cart.items[0].price, "10.00");
  const launch = await fixture();
  assert.equal((await launch.submit("premium_monthly")).status, 409);
  assert.equal(launch.payloads.length, 0);
});
