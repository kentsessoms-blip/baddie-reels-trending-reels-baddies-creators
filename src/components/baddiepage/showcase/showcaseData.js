const root = 'https://media.base44.com/images/public/6ab81827885cd2408d0fec0d/';
export const cover = root + 'ba906f0f6_generated_image.png';
export const portrait = root + 'b83753d2a_generated_image.png';
export const party = root + '35b346439_generated_image.png';
export const photos = [portrait, party, cover, party, portrait];
export const products = [
  { id: 'shades', name: 'Baddie Shades', price: 29.99, image: root + 'd322adadf_generated_image.png' },
  { id: 'hoodie', name: 'Baddie Hoodie', price: 49.99, image: root + 'daeddaf1a_generated_image.png' },
  { id: 'hat', name: 'Baddie Hat', price: 24.99, image: root + 'ac0f05117_generated_image.png' },
];
export const events = [
  { name: 'Atlanta Club Takeover', date: 'Oct 25, 2026', place: 'Atlanta, GA', image: party },
  { name: 'Miami Baddie Weekend', date: 'Nov 14, 2026', place: 'Miami, FL', image: portrait },
  { name: 'Las Vegas Expo', date: 'Dec 5, 2026', place: 'Las Vegas, NV', image: party },
];
export const tiers = [
  { name: 'Free Fan', price: '$0', text: 'Follow, basic photos, links' },
  { name: 'Baddie+', price: '$5 /mo', text: 'Exclusive photos, member perks, discounts, private posts' },
  { name: 'VIP Baddie', price: '$20 /mo', text: 'All access content, 1-on-1 chat, custom videos, early access' },
];