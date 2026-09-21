// Supplier template specifications for accurate card proof rendering.
// Printags model IDs are loaded authoritatively from GET /models at runtime;
// the specs below define known physical dimensions for proof preview.
// Metal Tap Tag specs are included for future use — metal is NOT in the
// current catalog and is NOT fulfilled by Printags.

// Standard CR80 card: 85.6mm × 54mm (ISO/IEC 7810 ID-1)
const CR80 = { width: 85.6, height: 54, bleed: 3, safeArea: 5, dpi: 300 };

// Printags model specs — dimensions from GET /models. Only non-metal models.
export const PRINTAGS_MODEL_SPECS = {
  pvccard_white: { ...CR80, finish: "matte", nfc: false, material: "PVC", canBeEncoded: false },
  mifare1k_pvccard_white: { ...CR80, finish: "matte", nfc: true, material: "PVC", canBeEncoded: true },
  ntag213_pvccard_white: { ...CR80, finish: "matte", nfc: true, material: "PVC", canBeEncoded: true },
  ntag424_pvccard_white: { ...CR80, finish: "matte", nfc: true, material: "PVC", canBeEncoded: true },
  ntag424_woodcard: { ...CR80, finish: "wood", nfc: true, material: "Wood", canBeEncoded: true },
};

// Tier → Printags model mapping. Validated at runtime against GET /models.
// NO metal mapping — metal is not offered by Printags.
export const TIER_MODEL_MAP = {
  qr: "pvccard_white",
  "classic-nfc": "ntag424_pvccard_white",
  "custom-nfc": "ntag424_pvccard_white",
  diamond: "ntag424_pvccard_white",
  "premium-nfc": "ntag424_pvccard_white",
};

// Metal Tap Tag specs — future use only, NOT in current catalog.
// Metal cards are engraving-only: no color printing, no QR over NFC panel.
export const METAL_SPECS = {
  ...CR80,
  finish: "engraving",
  material: "Metal",
  engravingOnly: true,
  nfc: true,
  // Rear NFC panel occupies center-right; QR must go in the half-chip zone (left half).
  nfcPanel: { x: 50, y: 50, width: 35, height: 40 }, // percentages of card
  halfChipQrZone: { x: 15, y: 50, width: 25, height: 25 },
};

export function getModelId(tierId) {
  return TIER_MODEL_MAP[tierId] || null;
}

export function getTemplateSpec(tierId) {
  const modelId = TIER_MODEL_MAP[tierId];
  if (!modelId) return null;
  return PRINTAGS_MODEL_SPECS[modelId] || null;
}

export function isMetalTier(tierId) {
  // No current tier is metal — this is for future metal Tap Tag products.
  return false;
}

// Check if a template is verified (has known dimensions). If not, approval is blocked.
export function isTemplateVerified(tierId) {
  return !!getTemplateSpec(tierId);
}