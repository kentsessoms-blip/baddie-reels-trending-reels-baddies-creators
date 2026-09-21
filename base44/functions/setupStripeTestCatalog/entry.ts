import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import Stripe from 'npm:stripe@14.25.0';
import { secrets } from 'base44:runtime';
import { SUBSCRIPTION_PLANS, BADDIE_TAP_CARD_SKU } from '../../shared/stripeConfig.ts';

async function productFor(stripe, catalogKey, name) {
  const products = await stripe.products.search({ query: `metadata['baddie_catalog']:'${catalogKey}'` });
  return products.data[0] || await stripe.products.create({ name, metadata: { baddie_catalog: catalogKey } });
}

async function priceFor(stripe, productId, sku, amount, recurring) {
  const prices = await stripe.prices.list({ lookup_keys: [sku], active: true, limit: 1 });
  if (prices.data[0]) {
    const price = prices.data[0];
    if (price.unit_amount !== amount || (recurring && price.recurring?.interval !== recurring)) throw new Error(`Stripe price mismatch for ${sku}`);
    return price;
  }
  return stripe.prices.create({ product: productId, currency: 'usd', unit_amount: amount, lookup_key: sku, recurring: recurring ? { interval: recurring } : undefined, metadata: { baddie_sku: sku } });
}

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const key = secrets.get('STRIPE_SECRET_KEY');
    if (!key || !key.startsWith('sk_test_')) return Response.json({ error: 'A Stripe Test Mode sk_test_ key is required; no live catalog was changed.' }, { status: 409 });
    const stripe = new Stripe(key);
    const basic = await productFor(stripe, 'basic', 'Baddie Basic');
    const pro = await productFor(stripe, 'pro', 'Baddie Pro');
    const vip = await productFor(stripe, 'vip', 'Baddie VIP');
    const cards = await productFor(stripe, 'cards', 'Baddie Tap Card');
    const products = { basic: basic.id, pro: pro.id, vip: vip.id, cards: cards.id };
    const prices = {};
    for (const plan of Object.values(SUBSCRIPTION_PLANS)) {
      const price = await priceFor(stripe, products[plan.plan], plan.sku, plan.amount, plan.interval);
      prices[plan.sku] = price.id;
    }
    const cardPriceCents = Number(secrets.get('BADDIE_TAP_CARD_PRICE_CENTS') || 0);
    if (!cardPriceCents || cardPriceCents < 100) return Response.json({ error: 'Set BADDIE_TAP_CARD_PRICE_CENTS (in cents) before initializing the card catalog.' }, { status: 409 });
    const cardPrice = await priceFor(stripe, cards.id, BADDIE_TAP_CARD_SKU, cardPriceCents, null);
    prices[BADDIE_TAP_CARD_SKU] = cardPrice.id;
    return Response.json({ testMode: true, products, prices });
  } catch (error) {
    console.error('Stripe catalog setup failed', { message: error.message });
    return Response.json({ error: error.message }, { status: 500 });
  }
}