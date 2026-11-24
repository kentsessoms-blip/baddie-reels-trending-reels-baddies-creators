// The reel categories are the server's own feed themes (base44/shared/reels.ts),
// so filtering here asks the feed for a real category instead of inventing one.
export const REEL_CATEGORIES = [
  { id: "", label: "All" },
  { id: "lifestyle", label: "Lifestyle" },
  { id: "business", label: "Business" },
  { id: "beauty", label: "Beauty" },
];

export const categoryLabel = (id) => REEL_CATEGORIES.find((item) => item.id === id)?.label || null;