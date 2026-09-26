// Smart Mode: reorders regular links by click count (ties keep manual order).
// Promo cards stay in the slots the creator placed them in.
export function smartOrderLinks(links, counts) {
  const ranked = links
    .filter((link) => link.category !== "promo")
    .sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0));
  let next = 0;
  return links.map((link) => (link.category === "promo" ? link : ranked[next++]));
}