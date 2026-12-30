---
description: Every admin console section, the backend function behind it, the full backend function catalog, and the rules that must never be stated wrongly.
---

# Admin console map

All console routes live under /admin and are checked on the server: a non-admin gets 403 and is sent away.

## Sections

- /admin Dashboard: live tiles from adminConsoleStats — users, new profiles today and in 7 days, MRR split by plan, card orders, cards in registry and claimed, leads, profile views, taps, open work. Latest signups, the pending moderation queue, tap traffic and this agent.
- /admin/users Users: accounts, plan tier, suspend or unsuspend, recipient contact details. Backed by adminUserManagement (list, get, set_tier, suspend, unsuspend, delete, save_contact, stats).
- /admin/members Members: member records and identities (MemberIdentity holds the member number).
- /admin/profiles Profiles: every creator profile on the network.
- /admin/verification Verification: identity requests awaiting review (reviewVerification).
- /admin/badges Verification Badges: grant or remove a badge for a checked creator (adminSetVerification). Never from payment alone.
- /admin/orders All Orders: printed card orders and tap-product orders.
- /admin/fulfillment Fulfillment Queue: orders waiting to be produced and shipped.
- /admin/print-card Print Card: one member or a whole batch, print-ready CR80, brand colours. The QR encodes the card's own /t/ URL. Batch export also gives a CSV. Paid cards get an activation slip; free giveaway cards get no slip. Recipient email and phone can be entered here. Backed by adminPrintCards.
- /admin/cards Cards: the registry with owner, type, status, tap URL and a print link.
- /admin/nfc NFC Registry: every physical product, owner and programming state.
- /admin/digital-tap Digital Tap: digital tap devices and events.
- /admin/memberships Memberships: plans, entitlements, comped memberships.
- /admin/wallet Wallet: Apple and Google Wallet passes.
- /admin/card-links Card Links: links attached to member cards (manageBaddieLink).
- /admin/discovery Discovery: what the showcase surfaces.
- /admin/card-activity Card Activity: every card ranked by use, NFC taps and QR scans split out.
- /admin/leads Leads: creator contact forms captured from public profiles.
- /admin/analytics Analytics: traffic, taps and link performance.
- /admin/segments Segments: audience groupings.
- /admin/moderation Moderation: reported reels, shorts and vibes plus the review queue.
- /admin/support Support: member support tickets.
- /admin/flags Flags: automated moderation flags.
- /admin/audit Audit Log: every admin action recorded server-side.
- /admin/trials Trials: trial claims and conversions.
- /admin/tools More Tools: bulk provisioning, wallet tests and migrations.

## Card and activation model

- A batch is paid or free giveaway.
- Each card has a permanent card ID (BL10001 style), its own QR and its own activation secret. The member number belongs to the person.
- An unclaimed card is not live: it opens the activation page instead of a profile.
- Paid cards carry an 8-character activation code in Crockford base32 (no I, L, O, U), printed on the slip as two groups of four. Case, dashes and spaces do not matter. Five wrong codes lock that card for 15 minutes.
- Free giveaway cards have no slip and no PIN: they activate with a 6-digit emailed code.
- Activation lives at /t/<code> and /d/<code> and runs three steps: 1 Account, 2 Profile, 3 Activate, showing "Device <card ID>". A claimed card opens the member's profile. An unknown code says it is not a BaddieLink card.
- "Activate a card" links point at /register-card.

## Backend function catalog

Cards, taps and orders: activateFreeCard (free card with emailed code), activateMyCard (member activates their card), activateNfcCard (pre-assigned card), adminPrintCards (print data and slips), adminShareCard (emails a card PDF and activation link), checkCardBenefitEligibility, claimCard (claims a paid card with its activation code), claimIncludedCard, confirmTapOrder, createBlankBaddieLink, createCardCheckout, fulfillmentWebhook, getCardCatalog, getFreeCard, getNfcQrCodes, listNfcProducts, manageNfcProducts, orderTapProduct, recordDigitalTapEvent, registerMyCard, relinkNfcCard, requestFreeCardCode, resolveCardTap, resolveMemberQR, revokeMyCard, sendNfcTapNotification, setupDigitalTap, submitFulfillmentOrder, submitIncludedCardOrder, updateOrderTracking.

Admin and console: adminAgeRestriction, adminAssistant (older guide-only Q&A), adminBaddieAi, adminConsoleStats, adminGoogleWalletSetup, adminGrantPremiumTrial, adminJosylnControl, adminModerateShort, adminReels, adminSetVerification, adminShowcaseControl, adminStripeTips, adminUserManagement, adminVibesTrial, backfillMemberIdentities, backfillMemberLocations, listAdminProfiles, migrateLegacyTiers, migrateOrgIds, reviewVerification.

Payments and membership: cancelBase44Subscription, claimVibesTrial, create-checkout, createCheckoutSession, createCustomerPortal, createStripeTip, createTipCheckout, getCountersVibesTrial, getCreatorEarnings, getCreatorTipEarnings, getMemberCount, getPremiumEntitlement, getPremiumPromoAudit, getPricing, grantFreeMembership, onPremiumTrialSignup, payments-webhook, setupStripeTestCatalog, startPremiumTrial, stripeConnectOnboarding, stripeConnectWebhook, stripeTipReceipt, stripeWebhook.

Wallet: checkAppleWalletCertificateHealth, createAdminAppleWalletTest, createAppleWalletPass, createGoogleWalletPass.

Profiles, links and privacy: attestAge, checkUsername, clampProfileBio, createProfile, deleteMyAccount, getOrCreateMemberIdentity, getPublicProfile, getPersonalAIConfig, provisionBaddieLink, reportProfile, saveMemberLocation, savePersonalAIConfig, saveProfile, unlockProtectedLink, verifyProfileAccess.

Vibes, reels and shorts: checkVibeAsset, createShortUpload, createVibeUpload, deleteVibeAsset, engageVibe, getReelsFeed, getReelsHome, getShortByCode, getShortComments, getShortPlaybackToken, getShortsAccess, getShortsAdminQueue, getShortsFeed, getTrendingVibesToday, getVibeShare, manageFeedPreferences, manageReels, manageShort, manageVibeNotifications, manageVibeRelations, manageVibeSaves, muxWebhook, notifyVibeReview, publishScheduledVibes, recordReelTap, recordShortEvent, reportAiContent, reportShort, reportVibe, saveVibeInterests, setVibeAudience, shareVibe, shortCommentAction, vibePreview, videoSitemap.

Messaging and social: getFollowState, listFollowers, manageMessages, manageTapContacts, sendDirectMessage, toggleFollow, toggleUserBlock.

Booking: createBooking, getBookingAvailability, manageBooking.

Competition: castCompetitionBallot, getCompetitionEntry, getCompetitionLeaderboard, getCompetitionStatus, manageCompetitionAdmin, manageCompetitionEntry, requestVoteCode, submitJudgeScore.

AI and voice: askJosyln, baddieAiReceptionist, baddieAiReceptionistLead, createVoicePackCheckout, deleteBaddieAiHistory, endVoiceSession, getBaddieAiDashboard, getVoiceAllowance, getVoicePacks, runBaddieAi, startVoiceSession.

Analytics and showcase: connectAudienceProvider, getLinkRanking (per profile, public), getLinksPageAnalytics, getShowcaseCreators, getTopCreators, getTrendingCreators, getVibesAnalytics, getVibesGrowth, updateShowcaseSettings.

A name in this catalog without a described behaviour is name-only: say you only have the name and point the admin to the dashboard's function list instead of inventing inputs or effects.

## Rules that must never be stated wrongly

- Every admin route is protected on the server, not by a hidden button.
- All links, QR payloads and PDFs use baddie.id as the canonical domain.
- Dashboard numbers come from real records, never placeholders.
- Verification badges are only for genuinely approved members, never from payment alone.
- Never invite or email someone who did not ask for it.
- Payments run on Base44 Payments. Refunds, payouts and account verification are handled in the app dashboard under Overview, Payments, Manage. The app's own order records are separate from the payment provider's transactions.
