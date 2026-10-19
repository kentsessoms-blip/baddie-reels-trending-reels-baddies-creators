export const PREMIUM_PROMO_KEY = "premium_free_everyone_2026";

export async function loadPremiumPromo(base44: any, nowMs: number = Date.now()) {
  const rows = await base44.asServiceRole.entities.PremiumPromo.filter(
    { config_key: PREMIUM_PROMO_KEY },
    "-updated_date",
    1,
  );
  const promo = (rows || [])[0] || null;
  const startsMs = new Date(promo?.starts_at || "").getTime();
  const endsMs = new Date(promo?.ends_at || "").getTime();
  const configured = !!promo && Number.isFinite(startsMs) && Number.isFinite(endsMs) && endsMs > startsMs;
  const active = configured && promo.enabled === true && nowMs >= startsMs && nowMs < endsMs;
  return {
    active,
    configured,
    starts_at: promo?.starts_at || null,
    ends_at: promo?.ends_at || null,
    label: promo?.label || "",
  };
}