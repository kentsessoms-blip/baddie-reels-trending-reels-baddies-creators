// Approved BaddieLink trial + Premium copy — kept in one place so every surface matches.
export const TRIAL_HEADLINE = "Be a Baddie for FREE. Unlock Premium for 14 Days.";
export const TRIAL_KEYCHAIN_INSERT = "Tap. Claim Your BaddieLink. Get 14 Days Premium FREE.";
export const TRIAL_DISCLOSURE =
  "No credit card required. No automatic charges and no subscription created. Keychains are sold separately — the trial is software only. When the 14 days end you keep your Free profile; upgrade only if you choose to. Unlimited social links for 14 days; then 5 active social links on Free. Additional links stay saved and hidden until upgrade.";

// New BaddieLink Premium offer: $10/month with AI text + Personal AI assistant.
// Voice is "Coming soon" until a provider is configured — never sold as working
// before it is. Physical NFC hardware is not included in the monthly offer.
export const PREMIUM_PRICE_CENTS = 1000;
export const PREMIUM_PRICE_LABEL = "$10";
export const PREMIUM_HEADLINE = "Your own personal AI assistant — coming soon to Premium.";
export const PREMIUM_SUBHEADLINE =
  "Premium includes unlimited links, premium themes, full analytics and AI text tools today. Your own personal AI assistant and voice are coming soon. Routing to your links is not completion of bookings or payments.";
export const VOICE_STATUS = "Coming soon";
export const VOICE_DISCLAIMER =
  "Personal AI voice is coming soon. AI text is available with Premium today. No unlimited voice, no automatic top-ups, no surprise overages — extra minutes must be purchased explicitly.";

export const trialDaysLabel = (daysLeft) => {
  const days = Math.max(0, Number(daysLeft) || 0);
  return days === 1 ? "1 day left" : `${days} days left`;
};

export const formatTrialDate = (iso) => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
};