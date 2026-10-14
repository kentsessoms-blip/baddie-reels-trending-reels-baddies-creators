// Display copy for the physical tap lineup. Prices here are for the member UI
// only — the amount actually charged comes from base44/shared/tapProducts.ts on
// the server, which is the authoritative source.
export const TAP_PRODUCTS = [
  {
    id: 'tap_card',
    label: 'Tap Card',
    tagline: 'The standard BaddieLink card',
    priceLabel: '$12.99',
    freeWithPremium: true,
    designNote: 'Black card, hot-pink crown, printed QR on the back.',
    perks: ['Works with the /t/ link you already have', 'No app needed for whoever you tap'],
    icon: 'card',
  },
  {
    id: 'tap_sticker',
    label: 'Tap Sticker',
    tagline: 'Matte black circle for the back of your phone',
    priceLabel: '$7.99',
    freeWithPremium: true,
    designNote: 'Slim NFC sticker — tap your phone, share your links.',
    perks: ['Sticks to a phone case or card holder', 'Nothing to charge'],
    icon: 'sticker',
  },
  {
    id: 'custom_card',
    label: 'Custom Card',
    tagline: 'Fully personalized, your name on the card face',
    priceLabel: '$20',
    freeWithPremium: false,
    designNote: 'Designed in the card designer — name, handle and artwork of your choosing.',
    perks: ['One-time price, no subscription needed', 'Your permanent /t/ link goes with it'],
    icon: 'custom',
  },
];

export const SHIPPING_NOTE = 'Ships in 1-2 weeks.';

export const getTapProduct = (id) => TAP_PRODUCTS.find((p) => p.id === id) || null;

export const TAP_PRODUCT_IDS = TAP_PRODUCTS.map((p) => p.id);