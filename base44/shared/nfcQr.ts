import QRCode from 'npm:qrcode@1.5.4';

// Server-side QR generation for physical products. Every QR encodes ONLY the
// product's permanent /t/ URL, so a printed QR (or a programmed NFC chip) never
// goes stale when the member edits their profile, links or handle later.
// Returns a PNG data URL that downloads and prints as an image file.
export async function qrPngDataUrl(url: string, width = 600): Promise<string> {
  return await QRCode.toDataURL(url, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width,
    type: 'image/png',
  });
}