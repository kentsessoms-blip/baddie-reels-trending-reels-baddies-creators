// Baddie.Cards physical card catalog — templates, tiers, pricing, and design-data helpers.
// Prices are in cents and must stay in sync with the TIER_PRICES map in createCheckoutSession.

export const CARD_TEMPLATES = [
  { id: "midnight-baddie", label: "Midnight Baddie", desc: "Matte black, neon pink", bg: "#0b0b12", accent: "#ff2d9b", text: "#ffffff", font: "poppins", finish: "matte" },
  { id: "hot-pink", label: "Hot Pink", desc: "Glossy pink, white logo", bg: "#ec4899", accent: "#ffffff", text: "#ffffff", font: "poppins", finish: "glossy" },
  { id: "diamond-baddie", label: "Diamond Baddie", desc: "Iridescent holographic", bg: "linear-gradient(135deg,#22d3ee,#a78bfa,#f472b6)", accent: "#ffffff", text: "#1a1a24", font: "montserrat", finish: "holographic" },
  { id: "pink-marble", label: "Pink Marble", desc: "Rose marble, gold", bg: "linear-gradient(135deg,#f9a8d4,#e0c3fc,#f5d97a)", accent: "#9d174d", text: "#3b0764", font: "playfair", finish: "premium" },
  { id: "boss-baddie", label: "Boss Baddie", desc: "Charcoal, gold foil", bg: "#1a1a1a", accent: "#d4af37", text: "#ffffff", font: "dmserif", finish: "metallic" },
  { id: "creator-baddie", label: "Creator Baddie", desc: "Clean white, bold cyan", bg: "#f5f5f5", accent: "#06b6d4", text: "#0b0b12", font: "inter", finish: "matte" },
];

export const CARD_TIERS = [
  { id: "qr", label: "QR Card", card_type: "qr", price: 1499, desc: "Printed QR code — no chip", badge: "QR" },
  { id: "classic-nfc", label: "Classic NFC", card_type: "nfc", price: 1999, desc: "Standard NFC card", badge: "NFC" },
  { id: "custom-nfc", label: "Custom NFC", card_type: "nfc", price: 2499, desc: "Your design + NFC chip", badge: "NFC" },
  { id: "diamond", label: "Diamond / Holographic", card_type: "nfc", price: 2999, desc: "Holographic finish + NFC", badge: "HOLO" },
  { id: "premium-nfc", label: "Premium NFC", card_type: "nfc", price: 3499, desc: "Premium finish + NFC", badge: "PREMIUM" },
  { id: "metal-nfc", label: "Metal NFC", card_type: "nfc", price: 4999, desc: "Brushed metal + NFC", badge: "METAL" },
];

export const PRO_PRICE = 900; // cents/month

export const FONT_STACKS = {
  system: "ui-sans-serif, system-ui, sans-serif",
  poppins: "'Poppins', sans-serif",
  playfair: "'Playfair Display', serif",
  inter: "'Inter', sans-serif",
  montserrat: "'Montserrat', sans-serif",
  dmserif: "'DM Serif Display', serif",
};

export const getTemplate = (id) => CARD_TEMPLATES.find((t) => t.id === id) || CARD_TEMPLATES[0];
export const getTier = (id) => CARD_TIERS.find((t) => t.id === id) || CARD_TIERS[1];

export function defaultDesignData(templateId = "midnight-baddie", tierId = "classic-nfc", profile = null) {
  const t = getTemplate(templateId);
  const tier = getTier(tierId);
  return {
    template: templateId,
    card_type: tier.card_type,
    tier: tierId,
    card_name: profile?.display_name || "",
    card_username: profile?.username || "",
    card_title: "",
    photo_url: profile?.photo_url || "",
    colors: { accent: t.accent, text: t.text, background: t.bg },
    font: t.font,
    icons: ["instagram", "tiktok", "snapchat", "cashapp"],
    layout: { photoPosition: "top", namePosition: "bottom" },
    back: { showQR: tier.card_type === "qr", showSocials: true },
  };
}