# Membership v2 review and launch checklist

## Offer
- Free: $0. Existing 5 active links, digital profile, QR, standard themes and basic analytics.
- **VIP**: $9.99/month or $99/year, reusing the verified Premium software entitlement and existing Base44 Payments checkout, with a new versioned SKU for each cadence.
- Elite: planned $24.99/month or $249/year. Display-only, not purchasable. Advanced AI, media/marketplace, support, domain and creator-economy benefits must be implemented and verified before a distinct paid Elite entitlement can be sold.
- The existing physical NFC card remains a separate configured product. No new hardware SKU, prepayment bundle, or promised included card; confirm actual supplier economics and eligibility rules before offering one.

Both monthly and yearly VIP orders are new products; existing Premium and retired legacy subscribers are not migrated, repriced, or canceled. A paid membership must be bound to a signed-in user with a completed profile. New checkout uses the existing payment provider; the separate legacy Stripe test-mode path is untouched. Existing product/pricing copy remains the current offer until launch. Annual terms are billed as one recurring yearly payment.

## Launch switch (off by default)
`MEMBERSHIP_V2_ENABLED=true` may be set only after the review and test environment verifies the configured provider, signed webhook settlement and cancellation. Pricing and checkout both check the flag plus required provider credentials and the webhook public key. Do not set this flag in production as part of this PR. Do not change existing payment secrets or publish automatically.

Before activation:
1. Confirm the merchant supports USD monthly and annual recurring charges and the callback URLs. Verify new eligible profile checkout in a non-production test environment.
2. Verify provider-approved payment at the exact configured price updates the purchase and Premium entitlement; verify the year/month interval; test duplicate delivery and cancellation.
3. Verify existing members keep their existing subscriptions, trial, and entitlements; old subscription checkout remains the current offer while the flag is off. Review any legacy marketing copy before activating.
4. New purchases are rejected when a current membership or unresolved membership purchase is found. Resolve pending/abandoned checkouts through support before trying again. This preflight check is best effort; provider-side checkout-session idempotency and concurrent checkout behavior require integration testing before live activation.
5. Confirm card fulfillment, shipping costs and annual benefits before introducing any bundled card.
6. Review separate-app identity and billing boundaries; this work does not implement cross-application SSO or a consolidated subscription for independent Base44 apps.

## Local verification
`node --test tests/memberships/catalog.test.mjs` (Node 24; uses the existing TypeScript dev dependency). These tests use mocked payment SDK/runtime and do not charge anyone. They verify plan prices, fail-closed launch gating, forged amount rejection, existing-member protection, and monthly/yearly checkout payloads. Live provider, webhook and mail delivery require staging tests.
