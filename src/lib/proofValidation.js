// Proof quality validation and design hashing for the Review & Approve flow.
// Warnings are issues the customer should review; blockers prevent approval.

import { getTemplateSpec, isMetalTier } from "./supplierTemplates";

// Deterministic hash of the design's print-relevant fields.
// If any field changes, the hash changes, invalidating a prior approval.
export function designHash(design) {
  const d = design || {};
  const str = JSON.stringify({
    template: d.template,
    tier: d.tier,
    card_type: d.card_type,
    card_name: d.card_name,
    card_username: d.card_username,
    card_title: d.card_title,
    photo_url: d.photo_url,
    colors: d.colors,
    font: d.font,
    icons: d.icons,
    back: d.back,
    layout: d.layout,
  });
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
    hash = hash & hash;
  }
  return "v1_" + (hash >>> 0).toString(36);
}

function hexLuminance(hex) {
  if (!hex || !hex.startsWith("#") || hex.length < 7) return 0.5;
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function extractFirstColor(bg) {
  if (!bg) return null;
  if (bg.startsWith("#")) return bg;
  if (bg.startsWith("linear-gradient(") || bg.startsWith("radial-gradient(")) {
    const match = bg.match(/#[0-9a-fA-F]{6}/);
    return match ? match[0] : null;
  }
  return null;
}

// Build production asset JSON for front and back, stored on the order at checkout.
export function buildProductionAssets(design, templateSpec, cardCode) {
  const d = design || {};
  const isNfc = (d.card_type || "nfc") === "nfc";
  const username = d.card_username || "yourname";
  const tapUrl = isNfc && cardCode
    ? `https://baddie.cards/t/${cardCode}`
    : `https://baddie.cards/u/${username}`;

  return {
    front: JSON.stringify({
      template: d.template,
      colors: d.colors,
      font: d.font,
      card_name: d.card_name || "",
      card_username: d.card_username || username,
      card_title: d.card_title || "",
      photo_url: d.photo_url || "",
      finish: templateSpec?.finish || "matte",
      material: templateSpec?.material || "PVC",
      dimensions: templateSpec ? { width: templateSpec.width, height: templateSpec.height } : null,
    }),
    back: JSON.stringify({
      qr_url: tapUrl,
      qr_enabled: d.back?.showQR !== false,
      socials: d.icons || [],
      show_socials: d.back?.showSocials !== false,
      nfc: isNfc,
      nfc_url: tapUrl,
      finish: templateSpec?.finish || "matte",
      material: templateSpec?.material || "PVC",
      dimensions: templateSpec ? { width: templateSpec.width, height: templateSpec.height } : null,
    }),
  };
}

// Validate the proof and return warnings + blockers.
// imgDimensions: { width, height } of the uploaded photo (null if no photo).
export function validateProof(design, tierId, imgDimensions) {
  const d = design || {};
  const spec = getTemplateSpec(tierId);
  const warnings = [];
  const blockers = [];

  // 1. Missing template — block approval
  if (!spec) {
    blockers.push({
      type: "missing_template",
      msg: "No verified supplier template for this product. Approval blocked — contact support.",
    });
  }

  // 2. Low-resolution artwork
  if (d.photo_url && imgDimensions) {
    const minPx = 800; // ~300 DPI at typical photo area size
    if (imgDimensions.width < 400 || imgDimensions.height < 400) {
      blockers.push({
        type: "low_res",
        msg: "Artwork is too low-resolution for print. Upload an image at least 800×800px.",
      });
    } else if (imgDimensions.width < minPx || imgDimensions.height < minPx) {
      warnings.push({
        type: "low_res",
        msg: "Artwork may look pixelated in print. For best results, upload an image at least 800×800px.",
      });
    }
  }

  // 3. Clipped text
  if ((d.card_name || "").length > 24) {
    warnings.push({ type: "clipped_text", msg: "Name on card is long — it may be clipped on the printed card." });
  }
  if ((d.card_title || "").length > 32) {
    warnings.push({ type: "clipped_text", msg: "Title/tagline is long — it may be clipped on the printed card." });
  }
  if ((d.card_username || "").length > 20) {
    warnings.push({ type: "clipped_text", msg: "Username is long — it may be clipped on the printed card." });
  }

  // 4. Contrast / readability
  const bg = d.colors?.background;
  const textColor = d.colors?.text;
  if (bg && textColor) {
    const bgFirst = extractFirstColor(bg);
    if (bgFirst && textColor.startsWith("#")) {
      const bgLum = hexLuminance(bgFirst);
      const textLum = hexLuminance(textColor);
      if (Math.abs(bgLum - textLum) < 0.25) {
        warnings.push({
          type: "contrast",
          msg: "Text and background colors have low contrast — text may be hard to read in print.",
        });
      }
    }
  }

  // 5. Transparent / background issues
  if (!bg || bg === "transparent" || bg === "none") {
    warnings.push({
      type: "background",
      msg: "No background color set — the card may print with an unexpected base color.",
    });
  }

  // 6. Metal-specific checks (future use — no current metal tiers)
  if (isMetalTier(tierId)) {
    if (d.photo_url) {
      blockers.push({
        type: "metal_graphics",
        msg: "Metal Tap Tag cards are engraving-only — color photos and graphics cannot be printed. Remove the photo or choose a different material.",
      });
    }
    if (d.colors?.accent && !d.colors?.accent.startsWith("#") === false && hexLuminance(d.colors.accent) > 0.5) {
      warnings.push({
        type: "metal_graphics",
        msg: "Metal cards use engraved (monochrome) output — colors will not appear as shown.",
      });
    }
  }

  return { warnings, blockers, hasPhoto: !!d.photo_url };
}