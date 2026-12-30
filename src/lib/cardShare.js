import { LINKS_SITE } from "@/lib/canonical";

// The address printed on the card itself, and the one a recipient opens from
// the email or the text. Paid products open /t/, free giveaway cards /d/.
export function cardActivationUrl(card) {
  if (!card?.card_code) return "";
  const path = card.batch_type === "free" ? "d" : "t";
  return `${LINKS_SITE}/${path}/${encodeURIComponent(card.card_code)}`;
}

export function cardShareMessage(card) {
  return `Your BaddieLink card ${card?.card_code || ""} is ready. Tap or scan it, or open ${cardActivationUrl(card)} to set it up.`;
}

// Opens the device's own message composer with the card link prefilled. The
// admin still has to press send, so nothing is delivered from the app.
export function smsShareHref(card, phone = "") {
  const digits = String(phone || "").replace(/[^\d+]/g, "");
  return `sms:${digits}?body=${encodeURIComponent(cardShareMessage(card))}`;
}