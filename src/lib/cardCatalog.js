// Baddie.Cards physical card catalog — templates, tiers, pricing, and design-data helpers.
// Prices are in cents and must stay in sync with the TIER_PRICES map in createCheckoutSession.

export const CARD_CATEGORIES = ["Signature", "Glam", "Pattern", "Photo", "Business"];

export const CARD_TEMPLATES = [
  { id: "midnight-baddie", label: "Midnight Baddie", desc: "Matte black with neon pink accents", bg: "#0b0b12", accent: "#ff2d9b", text: "#ffffff", font: "poppins", finish: "matte", category: "Signature", price: 1999, default_tier: "classic-nfc" },
  { id: "hot-pink", label: "Hot Pink", desc: "Glossy pink with white logo", bg: "#ec4899", accent: "#ffffff", text: "#ffffff", font: "poppins", finish: "glossy", category: "Glam", price: 1999, default_tier: "classic-nfc" },
  { id: "diamond-baddie", label: "Diamond Baddie", desc: "Iridescent holographic print effect", bg: "linear-gradient(135deg,#22d3ee,#a78bfa,#f472b6)", accent: "#ffffff", text: "#1a1a24", font: "montserrat", finish: "holographic", category: "Glam", price: 2999, default_tier: "diamond", print_note: "Holographic effect is a printed visual style — not actual holographic material" },
  { id: "pink-marble", label: "Pink Marble", desc: "Rose marble with gold accents", bg: "linear-gradient(135deg,#f9a8d4,#e0c3fc,#f5d97a)", accent: "#9d174d", text: "#3b0764", font: "playfair", finish: "premium", category: "Pattern", price: 3499, default_tier: "premium-nfc" },
  { id: "boss-baddie", label: "Boss Baddie", desc: "Charcoal with printed gold-foil look", bg: "#1a1a1a", accent: "#d4af37", text: "#ffffff", font: "dmserif", finish: "metallic", category: "Business", price: 3499, default_tier: "premium-nfc", print_note: "Gold foil is a printed visual style — not actual metal foil" },
  { id: "creator-baddie", label: "Creator Baddie", desc: "Clean white with bold cyan accent", bg: "#f5f5f5", accent: "#06b6d4", text: "#0b0b12", font: "inter", finish: "matte", category: "Business", price: 1999, default_tier: "classic-nfc" },
  { id: "neon-signature", label: "Neon Signature", desc: "Dark base with electric neon glow", bg: "linear-gradient(160deg,#0b0b12,#1a0a2e)", accent: "#00f0ff", text: "#ffffff", font: "montserrat", finish: "matte", category: "Signature", price: 2499, default_tier: "custom-nfc" },
  { id: "black-glam", label: "Black Glam", desc: "Jet black with sparkling pink glam", bg: "#0a0a0a", accent: "#ec4899", text: "#ffffff", font: "playfair", finish: "glossy", category: "Glam", price: 2499, default_tier: "custom-nfc" },
  { id: "leopard-luxe", label: "Leopard Luxe", desc: "Bold leopard print, fierce finish", bg: "linear-gradient(135deg,#d4a574,#8b6914,#5c3a1e)", accent: "#f9a8d4", text: "#ffffff", font: "poppins", finish: "matte", category: "Pattern", price: 2999, default_tier: "diamond" },
  { id: "gold-noir", label: "Gold Noir", desc: "Black with printed gold accents", bg: "linear-gradient(135deg,#0a0a0a,#1a1a1a)", accent: "#d4af37", text: "#f5d97a", font: "dmserif", finish: "metallic", category: "Glam", price: 3499, default_tier: "premium-nfc", print_note: "Gold accents are a printed visual style — not actual gold foil or metal" },
  { id: "hot-pink-chrome", label: "Hot Pink Chrome-Look", desc: "Hot pink with mirrored chrome-look print", bg: "linear-gradient(135deg,#ec4899,#f9a8d4,#ec4899)", accent: "#ffffff", text: "#ffffff", font: "poppins", finish: "chrome", category: "Glam", price: 3499, default_tier: "premium-nfc", print_note: "Chrome-look is a printed visual style — not actual chrome or metal" },
  { id: "custom-photo", label: "Custom Photo", desc: "Your own photo as the card face", bg: "#1a1a2e", accent: "#ec4899", text: "#ffffff", font: "inter", finish: "matte", category: "Photo", price: 2499, default_tier: "custom-nfc", is_custom_photo: true },
  { id: "business-logo", label: "Business Logo", desc: "Clean professional look with your logo", bg: "#f5f5f5", accent: "#0b0b12", text: "#0b0b12", font: "inter", finish: "matte", category: "Business", price: 1999, default_tier: "classic-nfc" },
];

export const CARD_TIERS = [
  { id: "qr", label: "QR Card", card_type: "qr", price: 1499, desc: "Printed QR code — no chip", badge: "QR" },
  { id: "classic-nfc", label: "Classic NFC", card_type: "nfc", price: 1999, desc: "Standard NFC card", badge: "NFC" },
  { id: "custom-nfc", label: "Custom NFC", card_type: "nfc", price: 2499, desc: "Your design + NFC chip", badge: "NFC" },
  { id: "diamond", label: "Diamond / Holographic", card_type: "nfc", price: 2999, desc: "Holographic finish + NFC", badge: "HOLO" },
  { id: "premium-nfc", label: "Premium NFC", card_type: "nfc", price: 3499, desc: "Premium finish + NFC", badge: "PREMIUM" },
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