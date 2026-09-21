// Baddie.Cards physical card catalog — ONE hardware product ("Baddie Tap Card")
// with EIGHT customer-selectable visual artwork/color templates. All eight are
// the same supplier-verifiable PVC NFC card with printed QR + NFC chip and the
// same permanent https://baddie.cards/t/{code} URL. Price is admin-configured via
// BADDIE_TAP_CARD_PRICE_CENTS and surfaced through getCardCatalog (never hardcoded).

export const BADDIE_TAP_CARD = {
  tier: "baddie-tap",
  card_type: "nfc",
  label: "Baddie Tap Card",
  desc: "Standard PVC NFC card, printed QR + NFC chip. One hardware product — artwork/color only differs.",
};

// Eight artwork templates. Colors only — NOT different materials, prices, or SKUs.
export const CARD_TEMPLATES = [
  { id: "signature-baddie", label: "Signature Baddie", desc: "Black with hot-pink Baddie Girl", bg: "#0b0b12", accent: "#ec4899", text: "#ffffff", font: "poppins", supportsPhoto: true },
  { id: "pink-luxe", label: "Pink Luxe", desc: "Layered pinks with black", bg: "linear-gradient(135deg,#f9a8d4,#ec4899,#be185d)", accent: "#0b0b12", text: "#ffffff", font: "poppins", supportsPhoto: true },
  { id: "purple-reign", label: "Purple Reign", desc: "Violet with magenta", bg: "linear-gradient(135deg,#2d1b4e,#6d28e9)", accent: "#d946ef", text: "#ffffff", font: "montserrat", supportsPhoto: true },
  { id: "red-siren", label: "Red Siren", desc: "Crimson with black", bg: "linear-gradient(135deg,#7f1d1d,#b91c1c)", accent: "#0b0b12", text: "#ffffff", font: "poppins", supportsPhoto: true },
  { id: "blue-ice", label: "Blue Ice", desc: "Electric blue with white", bg: "linear-gradient(135deg,#0ea5e9,#0369a1)", accent: "#ffffff", text: "#ffffff", font: "inter", supportsPhoto: true },
  { id: "golden-baddie", label: "Golden Baddie", desc: "Black with printed gold-look artwork (not metallic)", bg: "#0b0b12", accent: "#d4af37", text: "#f5d97a", font: "dmserif", supportsPhoto: false, printNote: "Gold-look is a printed visual style — not actual metal foil." },
  { id: "white-pearl", label: "White Pearl", desc: "White with hot pink and black", bg: "#f5f5f5", accent: "#ec4899", text: "#0b0b12", font: "playfair", supportsPhoto: true },
  { id: "emerald-boss", label: "Emerald Boss", desc: "Deep green with gold-look printed accents", bg: "linear-gradient(135deg,#064e3b,#065f46)", accent: "#d4af37", text: "#ffffff", font: "dmserif", supportsPhoto: true, printNote: "Gold-look is a printed visual style — not actual metal foil." },
];

export const FONT_STACKS = {
  system: "ui-sans-serif, system-ui, sans-serif",
  poppins: "'Poppins', sans-serif",
  playfair: "'Playfair Display', serif",
  inter: "'Inter', sans-serif",
  montserrat: "'Montserrat', sans-serif",
  dmserif: "'DM Serif Display', serif",
};

export const getTemplate = (id) => CARD_TEMPLATES.find((t) => t.id === id) || CARD_TEMPLATES[0];
export const getTier = () => ({ id: "baddie-tap", label: "Baddie Tap Card", card_type: "nfc" });

export function defaultDesignData(templateId = "signature-baddie", _tierId = "baddie-tap", profile = null) {
  const t = getTemplate(templateId);
  return {
    template: t.id,
    card_type: "nfc",
    tier: "baddie-tap",
    card_name: profile?.display_name || "",
    card_username: profile?.username || "",
    card_title: "",
    photo_url: profile?.photo_url || "",
    colors: { accent: t.accent, text: t.text, background: t.bg },
    font: t.font,
    icons: [],
    layout: { photoPosition: "top", namePosition: "bottom" },
    back: { showQR: true, showSocials: false },
  };
}