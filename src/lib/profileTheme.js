// Shared theme system for Baddie.Card profiles + theme studio.

export const FONTS = {
  system: { label: "System", stack: "ui-sans-serif, system-ui, sans-serif" },
  poppins: { label: "Poppins", stack: "'Poppins', sans-serif" },
  playfair: { label: "Playfair Display", stack: "'Playfair Display', serif" },
  inter: { label: "Inter", stack: "'Inter', sans-serif" },
  montserrat: { label: "Montserrat", stack: "'Montserrat', sans-serif" },
  dmserif: { label: "DM Serif", stack: "'DM Serif Display', serif" },
};

export const GRADIENTS = [
  "linear-gradient(160deg,#ec4899,#8b5cf6)",
  "linear-gradient(160deg,#f43f5e,#fb923c)",
  "linear-gradient(160deg,#0f172a,#22d3ee)",
  "linear-gradient(160deg,#1a1a1a,#d4af37)",
  "linear-gradient(160deg,#7c3aed,#ec4899)",
  "linear-gradient(160deg,#0ea5e9,#6366f1)",
  "linear-gradient(160deg,#fce7f3,#ddd6fe)",
  "linear-gradient(160deg,#111827,#374151)",
];

export const PRESETS = {
  baddie: {
    label: "Baddie",
    desc: "Bold pink-purple, the signature look",
    theme_color: "#ec4899",
    background_type: "gradient",
    gradient: "linear-gradient(160deg,#ec4899,#8b5cf6)",
    button_style: "solid",
    font: "poppins",
    layout_mode: "stack",
    animation: "fade",
    dark_mode: true,
  },
  minimal: {
    label: "Minimal",
    desc: "Clean, understated, monochrome",
    theme_color: "#111111",
    background_type: "none",
    gradient: "",
    button_style: "outline",
    font: "inter",
    layout_mode: "stack",
    animation: "fade",
    dark_mode: true,
  },
  neon: {
    label: "Neon",
    desc: "Electric cyan on deep slate",
    theme_color: "#22d3ee",
    background_type: "gradient",
    gradient: "linear-gradient(160deg,#0f172a,#22d3ee)",
    button_style: "glass",
    font: "montserrat",
    layout_mode: "stack",
    animation: "zoom",
    dark_mode: true,
  },
  pastel: {
    label: "Pastel",
    desc: "Soft, light, airy",
    theme_color: "#f9a8d4",
    background_type: "gradient",
    gradient: "linear-gradient(160deg,#fce7f3,#ddd6fe)",
    button_style: "pill",
    font: "poppins",
    layout_mode: "grid",
    animation: "slide-up",
    dark_mode: false,
  },
  luxury: {
    label: "Luxury",
    desc: "Gold on black, serif elegance",
    theme_color: "#d4af37",
    background_type: "gradient",
    gradient: "linear-gradient(160deg,#1a1a1a,#3f3f1f)",
    button_style: "solid",
    font: "dmserif",
    layout_mode: "stack",
    animation: "fade",
    dark_mode: true,
  },
  card: {
    label: "Card",
    desc: "Colorful glassy rows, banner-first",
    theme_color: "#ec4899",
    background_type: "gradient",
    gradient: "linear-gradient(160deg,#ec4899,#8b5cf6)",
    button_style: "glass",
    font: "poppins",
    layout_mode: "stack",
    animation: "slide-up",
    dark_mode: true,
  },
  sunset: {
    label: "Sunset",
    desc: "Warm yellow→orange, black buttons",
    theme_color: "#d97706",
    background_type: "gradient",
    gradient: "radial-gradient(circle at 50% 18%, #f3d03e, #d97706)",
    button_style: "solid",
    button_bg_color: "#000000",
    button_text_color: "#d97706",
    font: "dmserif",
    layout_mode: "stack",
    animation: "fade",
    dark_mode: false,
  },
  verified_baddie: {
    label: "Verified Baddie",
    desc: "Plum glow, diamond detail & clean links",
    theme_color: "#d9a7be",
    background_type: "none",
    gradient: "linear-gradient(180deg,#4a1c31,#090609)",
    button_style: "verified_baddie",
    font: "poppins",
    layout_mode: "stack",
    animation: "fade",
    dark_mode: true,
    avatar_border: "none",
    link_spacing: 10,
  },
  soft: {
    label: "Soft",
    desc: "Light, airy, gentle accent",
    theme_color: "#a855f7",
    background_type: "gradient",
    gradient: "linear-gradient(160deg,#fdf4ff,#fae8ff)",
    button_style: "pill",
    font: "poppins",
    layout_mode: "stack",
    animation: "fade",
    dark_mode: false,
  },
};

// ---- Contrast guardrails (WCAG) ----
function hexToRgb(hex) {
  if (!hex || typeof hex !== "string") return null;
  const h = hex.replace("#", "").trim();
  const n = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  if (n.length !== 6 || /[^0-9a-fA-F]/.test(n)) return null;
  const num = parseInt(n, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function relativeLuminance({ r, g, b }) {
  const toLin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

export function contrastRatio(fg, bg) {
  const fgRgb = hexToRgb(fg);
  const bgRgb = hexToRgb(bg);
  if (!fgRgb || !bgRgb) return 21;
  const l1 = relativeLuminance(fgRgb);
  const l2 = relativeLuminance(bgRgb);
  const [light, dark] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (light + 0.05) / (dark + 0.05);
}

// AA for large text / UI components (buttons) = 3:1
export function hasGoodContrast(fg, bg) {
  return contrastRatio(fg, bg) >= 3;
}

export const CARD_DESIGNS = [
  { id: "classic-black", label: "Classic Black", desc: "Matte black, pink logo", bg: "#0b0b12", accent: "#ec4899" },
  { id: "hot-pink", label: "Hot Pink", desc: "Glossy pink, white logo", bg: "#ec4899", accent: "#ffffff" },
  { id: "holographic", label: "Holographic", desc: "Iridescent rainbow", bg: "linear-gradient(135deg,#22d3ee,#a78bfa,#f472b6)", accent: "#ffffff" },
  { id: "minimal-white", label: "Minimal White", desc: "Clean white, black logo", bg: "#f5f5f5", accent: "#111111" },
  { id: "metallic-gold", label: "Metallic Gold", desc: "Brushed gold, black logo", bg: "linear-gradient(135deg,#d4af37,#f5d97a,#b8860b)", accent: "#1a1a1a" },
];

export const CARD_PRICE = 3500; // cents
export const PRO_PRICE = 900; // cents/month

export const getFontFamily = (profile) => FONTS[profile?.font]?.stack || FONTS.system.stack;

export const getBackgroundStyle = (profile) => {
  const t = profile?.background_type;
  // A photo/video background sits behind a dark scrim so the name, handle, bio
  // and link rows stay readable over an arbitrary member photo.
  if (t === "image" && profile.background_url) {
    return { hasMedia: true, media: profile.background_url, overlay: "bg-black/70 backdrop-blur-sm" };
  }
  if (t === "video" && profile.background_url) {
    return { hasMedia: true, media: profile.background_url, isVideo: true, overlay: "bg-black/70 backdrop-blur-sm" };
  }
  if (t === "gradient" && profile.gradient) {
    return { style: { background: profile.gradient } };
  }
  if (t === "color") {
    return { style: { background: profile.background_color || "#0b0b12" } };
  }
  const theme = profile?.theme_color || "#ec4899";
  return { style: { background: `linear-gradient(180deg, ${theme}33, #0b0b12 60%)` } };
};

export const parseGradient = (g) => {
  if (!g || typeof g !== "string" || !g.startsWith("linear-gradient(")) return null;
  const inner = g.slice("linear-gradient(".length, g.lastIndexOf(")"));
  const parts = inner.split(",").map((s) => s.trim());
  let angle = 160;
  let stops = [];
  if (parts[0] && parts[0].endsWith("deg")) {
    angle = parseInt(parts[0], 10) || 160;
    stops = parts.slice(1);
  } else {
    stops = parts;
  }
  if (stops.length < 2) return null;
  return { angle, stops };
};

export const composeGradient = (angle, stops) =>
  `linear-gradient(${angle}deg,${stops.join(",")})`;

export const getButtonStyle = (profile, styleOverride) => {
  const style = styleOverride || profile?.button_style || "solid";
  const theme = profile?.theme_color || "#ec4899";
  let base;
  switch (style) {
    case "verified_baddie":
      base = { className: "text-white border", style: { background: "rgba(28,22,28,0.88)", border: "1px solid rgba(231,207,219,0.2)", borderRadius: "14px", color: "#ffffff" } };
      break;
    case "solid":
      base = { className: "text-white border-transparent", style: { background: theme } };
      break;
    case "outline":
      base = { className: "bg-transparent border-2", style: { borderColor: theme } };
      break;
    case "pill":
      base = { className: "rounded-full bg-white/10 border border-white/25", style: {} };
      break;
    case "glass":
      base = { className: "bg-white/10 backdrop-blur-md border border-white/25", style: {} };
      break;
    default:
      base = { className: "bg-white/10 border border-white/20", style: {} };
  }
  // Manual custom overrides (Sunset preset or Fully Custom mode).
  if (profile?.button_bg_color) base.style.background = profile.button_bg_color;
  if (profile?.button_text_color) base.style.color = profile.button_text_color;
  if (profile?.button_radius != null) base.style.borderRadius = `${Number(profile.button_radius)}px`;
  if (profile?.button_border === "solid") {
    base.style.border = `1px solid ${profile.button_bg_color || profile.button_text_color || theme}`;
  }
  return base;
};

export const getAvatarBorderStyle = (profile) => {
  const style = profile?.avatar_border || "solid";
  const theme = profile?.theme_color || "#ec4899";
  const color = profile?.avatar_border_color || theme;
  const rgb = hexToRgb(color) || { r: 236, g: 72, b: 153 };
  switch (style) {
    case "none":
      return { ring: "" };
    case "gradient":
      return { ring: `0 0 0 4px ${theme}, 0 0 0 7px rgba(${rgb.r},${rgb.g},${rgb.b},0.35)` };
    case "glow":
      return { ring: `0 0 0 3px ${color}, 0 0 20px 5px rgba(${rgb.r},${rgb.g},${rgb.b},0.55)` };
    case "solid":
    default:
      return { ring: `0 0 0 4px ${color}` };
  }
};

export const getCoverOverlayStyle = (profile, dark) => {
  const style = profile?.cover_overlay || "fade";
  const theme = profile?.theme_color || "#ec4899";
  const color = profile?.cover_overlay_color || theme;
  const strength = profile?.cover_overlay_strength != null ? Number(profile.cover_overlay_strength) / 100 : 0.55;
  const base = dark ? "7,7,11" : "255,255,255";
  const rgb = hexToRgb(color) || { r: 236, g: 72, b: 153 };
  switch (style) {
    case "none":
      return { background: "none" };
    case "tint":
      return { background: `linear-gradient(180deg, rgba(${rgb.r},${rgb.g},${rgb.b},0), rgba(${rgb.r},${rgb.g},${rgb.b},${strength}))` };
    case "vignette":
      return { background: `radial-gradient(circle at 50% 40%, transparent 35%, rgba(0,0,0,${strength}) 100%)` };
    case "blur":
      return { background: `linear-gradient(180deg, rgba(${base},0), rgba(${base},${strength}))`, backdropFilter: "blur(5px)" };
    case "fade":
    default:
      return { background: `linear-gradient(180deg, rgba(${base},${dark ? 0.35 : 0.2}) 0%, rgb(${base}) 100%)` };
  }
};

export const getAnimationClass = (profile) => {
  switch (profile?.animation) {
    case "fade": return "bc-fade";
    case "slide-up": return "bc-slide-up";
    case "zoom": return "bc-zoom";
    case "bounce": return "bc-bounce";
    default: return "";
  }
};

export const applyPreset = (presetKey) => {
  const p = PRESETS[presetKey];
  if (!p) return {};
  return {
    theme_preset: presetKey,
    theme_color: p.theme_color,
    background_type: p.background_type,
    gradient: p.gradient,
    button_style: p.button_style,
    button_bg_color: p.button_bg_color || "",
    button_text_color: p.button_text_color || "",
    button_radius: p.button_radius ?? null,
    button_border: p.button_border || "none",
    link_spacing: p.link_spacing ?? null,
    font: p.font,
    layout_mode: p.layout_mode,
    animation: p.animation,
    dark_mode: p.dark_mode,
    avatar_border: p.avatar_border || "solid",
    avatar_border_color: p.avatar_border_color || "",
    cover_overlay: p.cover_overlay || "fade",
    cover_overlay_color: p.cover_overlay_color || "",
    cover_overlay_strength: p.cover_overlay_strength ?? 55,
  };
};