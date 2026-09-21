// Supplier template specs for the single Baddie Tap Card.
// Printags model ID is validated at runtime against GET /models.

// Standard CR80 card: 85.6mm × 54mm (ISO/IEC 7810 ID-1)
const CR80 = { width: 85.6, height: 54, bleed: 3, safeArea: 5, dpi: 300 };

export const PRINTAGS_MODEL_SPECS = {
  ntag424_pvccard_white: { ...CR80, finish: "matte", nfc: true, material: "PVC", canBeEncoded: true },
};

// Tier → Printags model mapping. Validated at runtime against GET /models.
export const TIER_MODEL_MAP = {
  "baddie-tap": "ntag424_pvccard_white",
};

export function getModelId(tierId) {
  return TIER_MODEL_MAP[tierId] || null;
}

export function getTemplateSpec(tierId) {
  const modelId = TIER_MODEL_MAP[tierId];
  if (!modelId) return null;
  return PRINTAGS_MODEL_SPECS[modelId] || null;
}

// Check if a template is verified (has known dimensions). If not, approval is blocked.
export function isTemplateVerified(tierId) {
  return !!getTemplateSpec(tierId);
}