// Approved BaddieLink trial copy — kept in one place so every surface matches.
export const TRIAL_HEADLINE = "Be a Baddie for FREE. Unlock Premium for 14 Days.";
export const TRIAL_KEYCHAIN_INSERT = "Tap. Claim Your BaddieLink. Get 14 Days Premium FREE.";
export const TRIAL_DISCLOSURE =
  "No credit card required. No automatic charges and no subscription created. Keychains are sold separately — the trial is software only. When the 14 days end you keep your Free profile; upgrade only if you choose to. Unlimited social links for 14 days; then 5 active social links on Free. Additional links stay saved and hidden until upgrade.";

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