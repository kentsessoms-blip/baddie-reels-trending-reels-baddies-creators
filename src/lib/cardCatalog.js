// Baddie.Cards physical card catalog — ONE product: the Baddie Tap Card.
// Standard supplier-verifiable PVC NFC card, black base, hot-pink Baddie branding,
// printed QR + NFC chip. Personalization: name, username, optional photo/logo.
// Price is NOT hardcoded here — it is admin-configured via BADDIE_TAP_CARD_PRICE_CENTS
// and surfaced to the client through the getCardCatalog backend function.

export const BADDIE_TAP_CARD = {
  id: "baddie-tap-card",
  label: "Baddie Tap Card",
  desc: "Black PVC NFC card with hot-pink Baddie branding, printed QR + NFC chip.",
  bg: "#0b0b12",
  accent: "#ec4899",
  text: "#ffffff",
  font: "poppins",
  tier: "baddie-tap",
  card_type: "nfc",
};

export const FONT_STACKS = {
  system: "ui-sans-serif, system-ui, sans-serif",
  poppins: "'Poppins', sans-serif",
  playfair: "'Playfair Display', serif",
  inter: "'Inter', sans-serif",
  montserrat: "'Montserrat', sans-serif",
  dmserif: "'DM Serif Display', serif",
};

export const getTemplate = () => BADDIE_TAP_CARD;
export const getTier = () => ({ id: "baddie-tap", label: "Baddie Tap Card", card_type: "nfc" });

export function defaultDesignData(_templateId = "baddie-tap-card", _tierId = "baddie-tap", profile = null) {
  return {
    template: "baddie-tap-card",
    card_type: "nfc",
    tier: "baddie-tap",
    card_name: profile?.display_name || "",
    card_username: profile?.username || "",
    card_title: "",
    photo_url: profile?.photo_url || "",
    colors: { accent: BADDIE_TAP_CARD.accent, text: BADDIE_TAP_CARD.text, background: BADDIE_TAP_CARD.bg },
    font: BADDIE_TAP_CARD.font,
    icons: [],
    layout: { photoPosition: "top", namePosition: "bottom" },
    back: { showQR: true, showSocials: false },
  };
}