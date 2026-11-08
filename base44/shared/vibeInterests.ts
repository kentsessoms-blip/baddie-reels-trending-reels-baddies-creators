// Cold-start interests for BaddieVibes, and the single keyword map the For You
// ranking and the interest picker both read. Nothing here invents data: a vibe
// is matched on its own title, caption and theme.

export const VIBE_INTERESTS = [
  { key: 'music', label: 'Music', keywords: ['music', 'song', 'sing', 'singer', 'dj', 'beat', 'track', 'album', 'concert', 'rap', 'rnb', 'playlist'] },
  { key: 'dance', label: 'Dance', keywords: ['dance', 'dancing', 'choreo', 'choreography', 'ballet', 'moves', 'twerks'] },
  { key: 'comedy', label: 'Comedy', keywords: ['comedy', 'funny', 'joke', 'prank', 'laugh', 'skit', 'humor', 'lol'] },
  { key: 'fashion', label: 'Fashion', keywords: ['fashion', 'outfit', 'ootd', 'style', 'haul', 'designer', 'streetwear', 'wardrobe'] },
  { key: 'beauty', label: 'Beauty', keywords: ['beauty', 'makeup', 'make up', 'glam', 'skincare', 'hair', 'lashes', 'nails', 'mua', 'wig'] },
  { key: 'fitness', label: 'Fitness', keywords: ['fitness', 'gym', 'workout', 'training', 'lifting', 'cardio', 'yoga', 'stretch'] },
  { key: 'food', label: 'Food', keywords: ['food', 'recipe', 'cook', 'cooking', 'foodie', 'meal', 'restaurant', 'chef', 'brunch', 'eat'] },
  { key: 'nightlife', label: 'Nightlife', keywords: ['nightlife', 'party', 'club', 'turn up', 'turnt', 'lounge', 'weekend', 'night out'] },
  { key: 'hbcu', label: 'HBCU', keywords: ['hbcu', 'homecoming', 'divine nine', 'fraternity', 'sorority', 'yard', 'campus', 'greek'] },
  { key: 'trucks', label: 'Trucks', keywords: ['truck', 'trucking', 'trucker', 'cdl', 'big rig', 'diesel', '18 wheeler', 'trailer', 'rig'] },
  { key: 'travel', label: 'Travel', keywords: ['travel', 'trip', 'vacation', 'beach', 'flight', 'island', 'getaway', 'road trip', 'roadtrip', 'explore'] },
];

export const VIBE_INTEREST_KEYS = VIBE_INTERESTS.map((entry) => entry.key);
export const MAX_VIBE_INTERESTS = VIBE_INTEREST_KEYS.length;

/** Keeps only known interests, de-duplicated and bounded. */
export function cleanInterests(value: any): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  for (const entry of value) {
    const key = String(entry || '').trim().toLowerCase();
    if (VIBE_INTEREST_KEYS.includes(key)) seen.add(key);
    if (seen.size >= MAX_VIBE_INTERESTS) break;
  }
  return Array.from(seen);
}

/** The interests one stored vibe belongs to, from its own text and its theme. */
export function interestsForReel(link: any): string[] {
  const text = [link?.label, link?.description, link?.subtitle].join(' ').toLowerCase();
  return VIBE_INTERESTS
    .filter((entry) => entry.key === link?.subtitle || entry.keywords.some((word) => text.includes(word)))
    .map((entry) => entry.key);
}

/** How many of the member's chosen interests one vibe matches. */
export function interestMatchCount(link: any, interests: any): number {
  const chosen = cleanInterests(interests);
  if (!chosen.length) return 0;
  return interestsForReel(link).filter((key) => chosen.includes(key)).length;
}