// Profile template library.
//
// A template is a complete look for a Baddie Profile: the theme fields the
// Theme Studio already understands, plus the link groupings it files the
// creator's own links into. Applying one writes the style through saveProfile
// (server-validated, ownership enforced) and re-groups the creator's existing
// links in order.
//
// A link's `category` is what draws a section heading on the public profile, so
// every template uses one group per category (never the same category twice) —
// the group titles shown to creators are the app's real section names.
import { CATEGORY_LABELS, SERVICE_CATALOG, detectService, findService } from "@/lib/baddieServices";

// Vibes belong to the BaddieVibes strip and are never re-grouped as link rows.
export const UNGROUPED_CATEGORIES = ["reel", "promo"];

export const PROFILE_TEMPLATES = [
  {
    id: "baddie-signature",
    label: "Baddie Signature",
    tagline: "Bold pink and violet, the house look",
    pro: false,
    style: {
      theme_preset: "baddie",
      theme_color: "#ec4899",
      background_type: "gradient",
      gradient: "linear-gradient(160deg,#ec4899,#8b5cf6)",
      button_style: "solid",
      button_bg_color: "",
      button_text_color: "",
      button_radius: null,
      button_border: "none",
      avatar_border: "solid",
      avatar_border_color: "",
      cover_overlay: "fade",
      cover_overlay_color: "",
      cover_overlay_strength: 55,
      link_spacing: 10,
      font: "poppins",
      layout_mode: "stack",
      animation: "fade",
      dark_mode: true,
    },
    groups: [
      { category: "social", services: ["instagram", "tiktok", "snapchat", "youtube", "threads", "x", "facebook"] },
      { category: "beauty", services: ["shopmy", "ltk", "amazon", "shopify", "etsy", "depop", "poshmark", "booksy", "styleseat", "calendly"] },
      { category: "money", services: ["cashapp", "venmo", "paypal", "tipme", "zelle"] },
      { category: "contact", services: ["email", "text", "call", "whatsapp"] },
    ],
  },
  {
    id: "soft-glam",
    label: "Soft Glam",
    tagline: "Airy pastels, rounded pill buttons",
    pro: false,
    style: {
      theme_preset: "pastel",
      theme_color: "#a855f7",
      background_type: "gradient",
      gradient: "linear-gradient(160deg,#fdf4ff,#fae8ff)",
      button_style: "pill",
      button_bg_color: "",
      button_text_color: "",
      button_radius: null,
      button_border: "none",
      avatar_border: "glow",
      avatar_border_color: "#e9d5ff",
      cover_overlay: "fade",
      cover_overlay_color: "",
      cover_overlay_strength: 45,
      link_spacing: 12,
      font: "poppins",
      layout_mode: "stack",
      animation: "slide-up",
      dark_mode: false,
    },
    groups: [
      { category: "social", services: ["instagram", "tiktok", "pinterest", "threads", "lemon8", "bereal"] },
      { category: "content", services: ["gallery", "videos", "blog", "latest", "reels"] },
      { category: "beauty", services: ["shopmy", "ltk", "amazon", "etsy", "booksy"] },
      { category: "contact", services: ["email", "whatsapp", "text"] },
    ],
  },
  {
    id: "beauty-booking",
    label: "Beauty & Booking",
    tagline: "Built for stylists, salons and artists",
    pro: false,
    style: {
      theme_preset: "custom",
      theme_color: "#c2185b",
      background_type: "gradient",
      gradient: "linear-gradient(160deg,#fff5f8,#ffe4ef)",
      button_style: "solid",
      button_bg_color: "#c2185b",
      button_text_color: "#ffffff",
      button_radius: 14,
      button_border: "none",
      avatar_border: "gradient",
      avatar_border_color: "",
      cover_overlay: "fade",
      cover_overlay_color: "",
      cover_overlay_strength: 45,
      link_spacing: 12,
      font: "dmserif",
      layout_mode: "stack",
      animation: "fade",
      dark_mode: false,
    },
    groups: [
      { category: "beauty", services: ["booksy", "styleseat", "vagaro", "glossgenius", "fresha", "squareappts", "acuity"] },
      { category: "social", services: ["instagram", "tiktok", "facebook", "youtube"] },
      { category: "professional", services: ["googlereviews", "yelp", "gbp", "mediakit", "ratecard"] },
      { category: "money", services: ["cashapp", "venmo", "paypal", "zelle"] },
      { category: "contact", services: ["call", "text", "email", "whatsapp"] },
    ],
  },
  {
    id: "creator-storefront",
    label: "Creator Storefront",
    tagline: "Shoppable two-up grid of offers",
    pro: false,
    style: {
      theme_preset: "card",
      theme_color: "#7c3aed",
      background_type: "gradient",
      gradient: "linear-gradient(160deg,#111827,#7c3aed)",
      button_style: "solid",
      button_bg_color: "",
      button_text_color: "",
      button_radius: 16,
      button_border: "none",
      avatar_border: "solid",
      avatar_border_color: "",
      cover_overlay: "fade",
      cover_overlay_color: "",
      cover_overlay_strength: 55,
      link_spacing: 10,
      font: "montserrat",
      layout_mode: "grid",
      animation: "slide-up",
      dark_mode: true,
    },
    groups: [
      { category: "creator", services: ["ltk", "shopmy", "amazon", "stanstore", "patreon", "kofi", "substack", "buymeacoffee", "linktree", "beacons"] },
      { category: "beauty", services: ["shopify", "etsy", "depop", "poshmark", "tiktokshop", "shein", "fashionnova"] },
      { category: "social", services: ["instagram", "tiktok", "youtube", "pinterest", "twitch"] },
      { category: "content", services: ["gallery", "videos", "blog", "latest"] },
      { category: "contact", services: ["email", "text", "collab"] },
    ],
  },
  {
    id: "money-tips",
    label: "Money & Tips",
    tagline: "Payments and tips up front",
    pro: false,
    style: {
      theme_preset: "custom",
      theme_color: "#10b981",
      background_type: "gradient",
      gradient: "linear-gradient(160deg,#04211a,#10b981)",
      button_style: "solid",
      button_bg_color: "",
      button_text_color: "",
      button_radius: 18,
      button_border: "none",
      avatar_border: "glow",
      avatar_border_color: "#34d399",
      cover_overlay: "fade",
      cover_overlay_color: "",
      cover_overlay_strength: 55,
      link_spacing: 12,
      font: "inter",
      layout_mode: "stack",
      animation: "fade",
      dark_mode: true,
    },
    groups: [
      { category: "money", services: ["cashapp", "venmo", "paypal", "zelle", "stripe", "squarepay", "tipme", "donate"] },
      { category: "creator", services: ["kofi", "buymeacoffee", "patreon", "substack"] },
      { category: "content", services: ["latest", "videos", "gallery", "blog"] },
      { category: "contact", services: ["email", "whatsapp", "text"] },
    ],
  },
  {
    id: "professional-card",
    label: "Professional Card",
    tagline: "Serious list layout for work and bookings",
    pro: false,
    style: {
      theme_preset: "custom",
      theme_color: "#38bdf8",
      background_type: "gradient",
      gradient: "linear-gradient(160deg,#0b1220,#1e293b)",
      button_style: "outline",
      button_bg_color: "",
      button_text_color: "",
      button_radius: 10,
      button_border: "none",
      avatar_border: "solid",
      avatar_border_color: "#38bdf8",
      cover_overlay: "fade",
      cover_overlay_color: "",
      cover_overlay_strength: 50,
      link_spacing: 8,
      font: "inter",
      layout_mode: "list",
      animation: "slide-up",
      dark_mode: true,
    },
    groups: [
      { category: "professional", services: ["portfolio", "resume", "mediakit", "ratecard", "collab", "brandform", "googlereviews", "yelp", "gbp"] },
      { category: "profile", services: ["website"] },
      { category: "social", services: ["linkedin", "x", "instagram", "youtube"] },
      { category: "contact", services: ["email", "call", "text", "whatsapp", "calendly"] },
    ],
  },
  {
    id: "verified-baddie",
    label: "Verified Baddie",
    tagline: "Plum glow, diamond detail, clean rows",
    pro: false,
    style: {
      theme_preset: "verified_baddie",
      theme_color: "#d9a7be",
      background_type: "none",
      gradient: "linear-gradient(180deg,#4a1c31,#090609)",
      button_style: "verified_baddie",
      button_bg_color: "",
      button_text_color: "",
      button_radius: null,
      button_border: "none",
      avatar_border: "none",
      avatar_border_color: "",
      cover_overlay: "fade",
      cover_overlay_color: "",
      cover_overlay_strength: 55,
      link_spacing: 10,
      font: "poppins",
      layout_mode: "stack",
      animation: "fade",
      dark_mode: true,
    },
    groups: [
      { category: "social", services: ["instagram", "tiktok", "youtube", "threads", "x"] },
      { category: "beauty", services: ["shopmy", "ltk", "booksy", "styleseat", "calendly"] },
      { category: "money", services: ["cashapp", "paypal", "venmo", "tipme"] },
      { category: "contact", services: ["email", "text", "call"] },
    ],
  },
  {
    id: "minimal-mono",
    label: "Minimal Mono",
    tagline: "Monochrome, quietly confident",
    pro: false,
    style: {
      theme_preset: "minimal",
      theme_color: "#111111",
      background_type: "none",
      gradient: "",
      button_style: "outline",
      button_bg_color: "",
      button_text_color: "",
      button_radius: null,
      button_border: "none",
      avatar_border: "none",
      avatar_border_color: "",
      cover_overlay: "fade",
      cover_overlay_color: "",
      cover_overlay_strength: 40,
      link_spacing: 14,
      font: "inter",
      layout_mode: "stack",
      animation: "fade",
      dark_mode: true,
    },
    groups: [
      { category: "profile", services: ["website"] },
      { category: "social", services: ["instagram", "linkedin", "x", "tiktok"] },
      { category: "professional", services: ["portfolio", "resume", "collab"] },
      { category: "contact", services: ["email", "call"] },
    ],
  },
  {
    id: "neon-nightlife",
    label: "Neon Nightlife",
    tagline: "Electric cyan glass over deep slate",
    pro: true,
    style: {
      theme_preset: "neon",
      theme_color: "#22d3ee",
      background_type: "gradient",
      gradient: "linear-gradient(160deg,#0f172a,#22d3ee)",
      button_style: "glass",
      button_bg_color: "",
      button_text_color: "",
      button_radius: 16,
      button_border: "none",
      avatar_border: "glow",
      avatar_border_color: "#22d3ee",
      cover_overlay: "tint",
      cover_overlay_color: "#22d3ee",
      cover_overlay_strength: 50,
      link_spacing: 10,
      font: "montserrat",
      layout_mode: "stack",
      animation: "zoom",
      dark_mode: true,
    },
    groups: [
      { category: "music", services: ["spotify", "applemusic", "soundcloud", "bandcamp", "podcasts"] },
      { category: "social", services: ["instagram", "tiktok", "twitch", "kick", "x"] },
      { category: "content", services: ["videos", "gallery", "reels", "latest"] },
      { category: "money", services: ["tipme", "cashapp", "paypal"] },
      { category: "contact", services: ["email", "text"] },
    ],
  },
  {
    id: "luxe-editorial",
    label: "Luxe Editorial",
    tagline: "Gold on black, serif and spacious",
    pro: true,
    style: {
      theme_preset: "luxury",
      theme_color: "#d4af37",
      background_type: "gradient",
      gradient: "linear-gradient(160deg,#1a1a1a,#3f3f1f)",
      button_style: "solid",
      button_bg_color: "#d4af37",
      button_text_color: "#111111",
      button_radius: 4,
      button_border: "none",
      avatar_border: "solid",
      avatar_border_color: "#d4af37",
      cover_overlay: "vignette",
      cover_overlay_color: "",
      cover_overlay_strength: 60,
      link_spacing: 16,
      font: "dmserif",
      layout_mode: "list",
      animation: "fade",
      dark_mode: true,
    },
    groups: [
      { category: "professional", services: ["mediakit", "ratecard", "portfolio", "resume", "brandform"] },
      { category: "creator", services: ["stanstore", "shopmy", "ltk", "substack"] },
      { category: "beauty", services: ["shopify", "etsy", "tiktokshop"] },
      { category: "social", services: ["instagram", "youtube", "pinterest", "linkedin"] },
      { category: "contact", services: ["email", "call", "collab"] },
    ],
  },
  {
    id: "golden-hour",
    label: "Golden Hour",
    tagline: "Warm amber and cream, tiles in two columns",
    pro: false,
    style: {
      theme_preset: "custom",
      theme_color: "#b45309",
      background_type: "gradient",
      gradient: "linear-gradient(160deg,#fef3c7,#fb923c)",
      button_style: "pill",
      button_bg_color: "#7c2d12",
      button_text_color: "#fff7ed",
      button_radius: 24,
      button_border: "none",
      avatar_border: "gradient",
      avatar_border_color: "",
      cover_overlay: "fade",
      cover_overlay_color: "",
      cover_overlay_strength: 40,
      link_spacing: 12,
      font: "dmserif",
      layout_mode: "grid",
      animation: "slide-up",
      dark_mode: false,
    },
    groups: [
      { category: "profile", services: ["website", "vcard"] },
      { category: "social", services: ["instagram", "tiktok", "pinterest", "youtube"] },
      { category: "beauty", services: ["shopmy", "ltk", "amazon", "shopify", "etsy"] },
      { category: "contact", services: ["email", "text", "whatsapp"] },
    ],
  },
  {
    id: "coastal-sage",
    label: "Coastal Sage",
    tagline: "Sea glass and teal, calm rows",
    pro: false,
    style: {
      theme_preset: "custom",
      theme_color: "#0f766e",
      background_type: "gradient",
      gradient: "linear-gradient(160deg,#f0fdfa,#99f6e4)",
      button_style: "solid",
      button_bg_color: "#0f766e",
      button_text_color: "#ffffff",
      button_radius: 14,
      button_border: "none",
      avatar_border: "solid",
      avatar_border_color: "#0f766e",
      cover_overlay: "fade",
      cover_overlay_color: "",
      cover_overlay_strength: 35,
      link_spacing: 10,
      font: "inter",
      layout_mode: "list",
      animation: "fade",
      dark_mode: false,
    },
    groups: [
      { category: "profile", services: ["website"] },
      { category: "social", services: ["instagram", "tiktok", "linkedin", "x", "youtube"] },
      { category: "professional", services: ["portfolio", "resume", "mediakit", "ratecard", "calendly"] },
      { category: "contact", services: ["email", "call", "text"] },
    ],
  },
  {
    id: "candy-pop",
    label: "Candy Pop",
    tagline: "Bubblegum, lemon and mint with a bounce",
    pro: false,
    style: {
      theme_preset: "pastel",
      theme_color: "#db2777",
      background_type: "gradient",
      gradient: "linear-gradient(140deg,#fef08a,#f9a8d4 52%,#a5f3fc)",
      button_style: "pill",
      button_bg_color: "#111827",
      button_text_color: "#ffffff",
      button_radius: 26,
      button_border: "none",
      avatar_border: "glow",
      avatar_border_color: "#f9a8d4",
      cover_overlay: "tint",
      cover_overlay_color: "#f9a8d4",
      cover_overlay_strength: 35,
      link_spacing: 12,
      font: "montserrat",
      layout_mode: "stack",
      animation: "bounce",
      dark_mode: false,
    },
    groups: [
      { category: "social", services: ["instagram", "tiktok", "snapchat", "pinterest", "lemon8", "bereal"] },
      { category: "content", services: ["videos", "gallery", "reels", "latest"] },
      { category: "beauty", services: ["shopmy", "ltk", "amazon", "tiktokshop", "depop", "poshmark"] },
      { category: "money", services: ["cashapp", "venmo", "paypal", "tipme"] },
      { category: "contact", services: ["text", "email", "whatsapp"] },
    ],
  },
  {
    id: "studio-clean",
    label: "Studio Clean",
    tagline: "White space, serif headings, work first",
    pro: false,
    style: {
      theme_preset: "custom",
      theme_color: "#111827",
      background_type: "gradient",
      gradient: "linear-gradient(180deg,#fafafa,#e7e5e4)",
      button_style: "outline",
      button_bg_color: "",
      button_text_color: "",
      button_radius: 8,
      button_border: "none",
      avatar_border: "solid",
      avatar_border_color: "#111827",
      cover_overlay: "fade",
      cover_overlay_color: "",
      cover_overlay_strength: 25,
      link_spacing: 14,
      font: "playfair",
      layout_mode: "list",
      animation: "fade",
      dark_mode: false,
    },
    groups: [
      { category: "professional", services: ["portfolio", "resume", "mediakit", "ratecard", "collab", "brandform"] },
      { category: "content", services: ["gallery", "videos", "blog", "latest"] },
      { category: "profile", services: ["website", "vcard"] },
      { category: "social", services: ["instagram", "linkedin", "x", "youtube"] },
      { category: "contact", services: ["email", "calendly", "call"] },
    ],
  },
];

const SERVICE_KEYS = new Set(SERVICE_CATALOG.map((service) => service.key));

/** The catalog service behind a stored link: the key held in `icon`, or the
 * service its URL belongs to. Null when nothing identifies it. */
export function linkServiceKey(link) {
  const icon = String(link?.icon || "").trim();
  if (icon && SERVICE_KEYS.has(icon)) return icon;
  return detectService(link?.url || "")?.key || null;
}

/** Which of the template's groups a link belongs to: by the service it is,
 * then by its own category, then the template's last group as the catch-all. */
function groupIndexForLink(link, groups) {
  const key = linkServiceKey(link);
  if (key) {
    const byService = groups.findIndex((group) => (group.services || []).includes(key));
    if (byService !== -1) return byService;
  }
  const byCategory = groups.findIndex((group) => group.category === link.category);
  return byCategory !== -1 ? byCategory : groups.length - 1;
}

const byStoredOrder = (a, b) =>
  (a.order ?? 0) - (b.order ?? 0) || String(a.created_date || "").localeCompare(String(b.created_date || ""));

/**
 * What applying a template does to the creator's links: each ordinary link is
 * filed into one of the template's sections and given its place in the new
 * order, so the sections run in the template's order with the creator's own
 * sequence kept inside each one. Promo cards are kept and moved after the
 * sections; vibes are left untouched.
 */
export function regroupPlan(links, template) {
  const groups = template?.groups || [];
  const rows = links || [];
  if (!groups.length) return { updates: [], sections: [], total: 0, promos: 0 };

  const groupable = rows.filter((link) => link && !UNGROUPED_CATEGORIES.includes(link.category)).sort(byStoredOrder);
  const buckets = groups.map(() => []);
  for (const link of groupable) buckets[groupIndexForLink(link, groups)].push(link);

  const updates = [];
  const sections = [];
  let order = 0;
  buckets.forEach((bucket, index) => {
    const group = groups[index];
    sections.push({
      category: group.category,
      title: CATEGORY_LABELS[group.category] || group.category,
      count: bucket.length,
      labels: bucket.slice(0, 6).map((link) => link.label).filter(Boolean),
    });
    for (const link of bucket) updates.push({ id: link.id, category: group.category, order: order++ });
  });

  const promos = rows.filter((link) => link && link.category === "promo").sort(byStoredOrder);
  for (const promo of promos) updates.push({ id: promo.id, category: "promo", order: order++ });

  return { updates, sections, total: groupable.length, promos: promos.length };
}

/** The creator's links as the applied template would order them — used for the
 * live preview, so it shows the real grouping rather than a mock-up. */
export function templateLinkOrder(links, template) {
  const { updates } = regroupPlan(links, template);
  if (!updates.length) return [];
  const planned = new Map(updates.map((update) => [update.id, update]));
  return (links || [])
    .filter((link) => link && planned.has(link.id))
    .map((link) => ({ ...link, category: planned.get(link.id).category, order: planned.get(link.id).order }))
    .sort((a, b) => a.order - b.order);
}

/** Template sections the creator has nothing in yet, as one-tap add chips. */
export function suggestedServices(template, links) {
  const have = new Set((links || []).map(linkServiceKey).filter(Boolean));
  return (template?.groups || []).flatMap((group) =>
    (group.services || [])
      .filter((key) => !have.has(key))
      .map((key) => {
        const service = findService(key);
        if (!service) return null;
        return {
          ...service,
          group_category: group.category,
          group_title: CATEGORY_LABELS[group.category] || group.category,
        };
      })
      .filter(Boolean)
  );
}