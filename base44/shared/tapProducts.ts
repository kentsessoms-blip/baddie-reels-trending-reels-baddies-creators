// The physical tap lineup sold to members.
//
// This module is the AUTHORITATIVE source for prices and for which products
// carry a free one with Premium: the member UI keeps its own display copy
// (src/lib/tapProducts.js) and sends only a product id, so the amount charged is
// always the one here. Nothing about stock levels is stored or shown — there is
// no real inventory count to report, so the only promise made is the shipping
// window.
export const TAP_PRODUCT_IDS = ['tap_card', 'tap_sticker', 'custom_card'];

export const SHIPPING_NOTE = 'Ships in 1-2 weeks.';

type TapProduct = {
  id: string;
  label: string;
  priceCents: number;
  freeWithPremium: boolean;
  nfcProductType: string;
  designKey: string;
};

export const TAP_PRODUCTS: Record<string, TapProduct> = {
  tap_card: {
    id: 'tap_card',
    label: 'BaddieLink Tap Card',
    priceCents: 1299,
    freeWithPremium: true,
    nfcProductType: 'pvc_card',
    designKey: 'signature-baddie',
  },
  tap_sticker: {
    id: 'tap_sticker',
    label: 'BaddieLink Tap Sticker',
    priceCents: 799,
    freeWithPremium: true,
    nfcProductType: 'sticker',
    designKey: 'matte-black-circle',
  },
  custom_card: {
    id: 'custom_card',
    label: 'Custom BaddieLink Tap Card',
    priceCents: 2000,
    freeWithPremium: false,
    nfcProductType: 'pvc_card',
    designKey: 'custom',
  },
};

export function getTapProduct(id: any): TapProduct | null {
  const key = String(id || '').trim();
  return TAP_PRODUCT_IDS.includes(key) ? TAP_PRODUCTS[key] : null;
}

// US addresses only for now, matching the existing card checkout. Name, street,
// city, ZIP and a phone number are all required before anything ships.
export function validTapShipping(s: any): boolean {
  return !!(
    s
    && typeof s.name === 'string' && s.name.trim()
    && typeof s.phone === 'string' && s.phone.trim().length >= 7
    && typeof s.addressLine1 === 'string' && s.addressLine1.trim()
    && typeof s.city === 'string' && s.city.trim()
    && typeof s.postcode === 'string' && s.postcode.trim().length >= 3
    && s.countryCode === 'US'
  );
}

export function tapShippingLine(s: any): string {
  const line2 = s.addressLine2 ? `, ${String(s.addressLine2).trim()}` : '';
  return `${String(s.addressLine1).trim()}${line2}, ${String(s.city).trim()}, ${String(s.postcode).trim()} US`;
}