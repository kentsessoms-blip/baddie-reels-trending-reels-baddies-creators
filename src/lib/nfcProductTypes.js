// Product types for BaddieLink physical products. Cards, keychains, stickers
// and wristbands all share the same permanent-URL registration model.
export const NFC_PRODUCT_TYPES = [
  { value: 'card', label: 'Card' },
  { value: 'pvc_card', label: 'PVC card' },
  { value: 'metal_card', label: 'Metal card' },
  { value: 'keychain', label: 'Keychain' },
  { value: 'sticker', label: 'Sticker' },
  { value: 'wristband', label: 'Wristband' },
];

export const nfcProductTypeLabel = (value) =>
  NFC_PRODUCT_TYPES.find((t) => t.value === value)?.label || 'Card';