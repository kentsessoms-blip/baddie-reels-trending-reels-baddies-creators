// Shared Stripe helpers for the two checkout entry points — subscriptions
// (createCheckoutSession) and physical cards (createCardCheckout). Both need the
// same customer resolution and the same server-side price verification, so the
// logic lives here once instead of in each function.

export async function getOrCreateCustomer(stripe: any, profile: any, user: any) {
  if (profile?.stripe_customer_id) {
    try {
      const customer = await stripe.customers.retrieve(profile.stripe_customer_id);
      if (!customer.deleted) return customer;
    } catch (error) {
      console.warn('Stored Stripe customer unavailable', { userId: user.id });
    }
  }
  const existing = await stripe.customers.list({ email: user.email, limit: 1 });
  return existing.data[0] || await stripe.customers.create({
    email: user.email,
    name: user.full_name || undefined,
    metadata: { base44_user_id: user.id },
  });
}

// The amount always comes from the server (SKU map or admin-set secret); a
// client-supplied price is ignored. A Stripe price whose amount, currency or
// interval does not match what the app charges is refused rather than billed.
export async function verifiedPrice(stripe: any, lookupKey: string, amount: number, interval: string | null = null) {
  const prices = await stripe.prices.list({ lookup_keys: [lookupKey], active: true, limit: 1 });
  const price = prices.data[0];
  if (!price || price.unit_amount !== amount || price.currency !== 'usd' || (interval && price.recurring?.interval !== interval)) {
    throw new Error(`Stripe Test Mode price is not configured for ${lookupKey}`);
  }
  return price.id;
}