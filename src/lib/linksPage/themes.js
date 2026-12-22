// The Links Page's own design system. Deliberately separate from the
// BaddieProfile theme system: the link page has a clean layout of its own.

export const PALETTES = {
  noir: { label: "Noir", accent: "#ff1493", surface: "#08080a", text: "#ffffff", muted: "rgba(255,255,255,0.62)", card: "rgba(255,255,255,0.055)", border: "rgba(255,255,255,0.12)", dark: true },
  cream: { label: "Cream", accent: "#b3125a", surface: "#fdf8f3", text: "#191310", muted: "#6b625c", card: "#ffffff", border: "rgba(0,0,0,0.08)", dark: false },
  sage: { label: "Sage", accent: "#3f6b52", surface: "#f2f6f1", text: "#16201a", muted: "#5d6b62", card: "#ffffff", border: "rgba(0,0,0,0.08)", dark: false },
  ocean: { label: "Ocean", accent: "#2f6df6", surface: "#f4f8ff", text: "#0c1526", muted: "#5c6b80", card: "#ffffff", border: "rgba(12,30,60,0.09)", dark: false },
  sunset: { label: "Sunset", accent: "#f0562d", surface: "#1a1010", text: "#fff7f1", muted: "rgba(255,247,241,0.66)", card: "rgba(255,255,255,0.06)", border: "rgba(255,255,255,0.11)", dark: true },
  sage: { label: "Sage", surface: "#f2f5ef", accent: "#3f6b52", text: "#12201a", muted: "#5c6b62", card: "#ffffff", border: "rgba(18,32,26,0.09)", dark: false },
  lilac: { label: "Lilac", accent: "#7c3aed", surface: "#f7f4fd", text: "#1a1426", muted: "#665e78", card: "#ffffff", border: "rgba(26,20,38,0.08)", dark: false },
  slate: { label: "Slate", accent: "#38bdf8", surface: "#0f172a", text: "#f1f5f9", muted: "rgba(241,245,249,0.62)", card: "rgba(255,255,255,0.06)", border: "rgba(255,255,255,0.12)", dark: true },
  rose: { label: "Rose", accent: "#e11d48", surface: "#fff1f4", text: "#1c0a10", muted: "#7a5560", card: "#ffffff", border: "rgba(28,10,16,0.08)", dark: false },
};

export const PALETTE_KEYS = Object.keys(PALETTES);

export const FONT_PAIRS = {
  modern: { label: "Modern", heading: "'Poppins', sans-serif", body: "'Inter', sans-serif" },
  editorial: { label: "Editorial", heading: "'Playfair Display', serif", body: "'Inter', sans-serif" },
  classic: { label: "Classic", heading: "'DM Serif Display', serif", body: "ui-sans-serif, system-ui, sans-serif" },
  bold: { label: "Bold", heading: "'Montserrat', sans-serif", body: "'Poppins', sans-serif" },
};

export const FONT_PAIR_KEYS = Object.keys(FONT_PAIRS);

export const BUTTON_SHAPES = {
  rounded: { label: "Rounded", radius: 14 },
  pill: { label: "Pill", radius: 999 },
  square: { label: "Square", radius: 6 },
  soft: { label: "Soft", radius: 22 },
};

export const BUTTON_SHAPE_KEYS = Object.keys(BUTTON_SHAPES);

export const LAYOUTS = {
  stack: { label: "Stack" },
  grid: { label: "Grid" },
  card: { label: "Card" },
  hero: { label: "Hero" },
};

export const LAYOUT_KEYS = Object.keys(LAYOUTS);

export const GRADIENTS = [
  "linear-gradient(165deg,#1b0b16,#08080a)",
  "linear-gradient(165deg,#2a1030,#0b0a14)",
  "linear-gradient(165deg,#ff1493,#7c3aed)",
  "linear-gradient(165deg,#fdf8f3,#f4e6d8)",
  "linear-gradient(165deg,#0f172a,#155e75)",
  "linear-gradient(165deg,#12201a,#2f4a3b)",
];

export const DEFAULT_SETTINGS = {
  language: "en",
  palette: "noir",
  font_pair: "modern",
  button_shape: "rounded",
  layout: "stack",
  accent: "",
  background_type: "gradient",
  background_color: "#08080a",
  background_gradient: GRADIENTS[0],
  background_url: "",
  hero_url: "",
  hero_type: "image",
  chip_text: "",
  capture_enabled: false,
};

// The design fields a saved template carries — everything in the design panel,
// never the profile it was saved from.
export const DESIGN_KEYS = Object.keys(DEFAULT_SETTINGS);

export function pickDesign(source) {
  return DESIGN_KEYS.reduce((out, key) => {
    out[key] = source?.[key] ?? DEFAULT_SETTINGS[key];
    return out;
  }, {});
}

// A profile that has never opened the studio still gets a sensible page:
// its saved profile colour becomes the accent.
export function resolveTheme(settings, profile) {
  const palette = PALETTES[settings?.palette] || PALETTES.noir;
  const accent = settings?.accent || profile?.theme_color || palette.accent;
  return {
    ...palette,
    accent,
    fonts: FONT_PAIRS[settings?.font_pair] || FONT_PAIRS.modern,
    radius: (BUTTON_SHAPES[settings?.button_shape] || BUTTON_SHAPES.rounded),
  };
}

export function backgroundStyle(settings, theme) {
  const type = settings?.background_type || "gradient";
  if (type === "solid") return { background: settings?.background_color || theme.surface };
  if (type === "photo" && settings?.background_url) return { background: theme.surface };
  return { background: settings?.background_gradient || GRADIENTS[0] };
}