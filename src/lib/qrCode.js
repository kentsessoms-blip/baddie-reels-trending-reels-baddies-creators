import QRCode from "qrcode";

// Local QR code generation using the vetted `qrcode` npm package.
// No external API calls — QR codes are generated entirely in the browser.
// Each QR encodes exactly the canonical URL passed to it (profile URL or
// device redirect URL), preserving independent device revocation and
// scan-to-claim preprogrammed hardware.

/**
 * Generate a QR code as a PNG data URL (base64).
 * @param {string} data - The URL or text to encode
 * @param {object} opts - { margin, color, background, width }
 * @returns {Promise<string>} data URL
 */
export async function toPngDataUrl(data, opts = {}) {
  const { margin = 2, color = "#0b0b12", background = "#ffffff", width = 400 } = opts;
  return QRCode.toDataURL(data, {
    margin,
    width,
    color: { dark: color, light: background },
    errorCorrectionLevel: "M",
  });
}

/**
 * Generate a QR code as an SVG string.
 * @param {string} data - The URL or text to encode
 * @param {object} opts - { margin, color, background }
 * @returns {Promise<string>} SVG markup
 */
export async function toSvg(data, opts = {}) {
  const { margin = 2, color = "#0b0b12", background = "#ffffff" } = opts;
  return QRCode.toString(data, {
    type: "svg",
    margin,
    color: { dark: color, light: background },
    errorCorrectionLevel: "M",
  });
}

/**
 * Generate a QR code and render it onto a canvas with an optional center
 * logo overlay (used by the dashboard QR tool).
 * @param {string} data - The URL to encode
 * @param {object} opts - { margin, color, background, width, logoText, logoBg, logoFg }
 * @returns {Promise<string>} canvas data URL (PNG)
 */
export async function toCanvasWithLogo(data, opts = {}) {
  const { margin = 2, color = "#0b0b12", background = "#ffffff", width = 1000, logoText = "B", logoBg, logoFg } = opts;
  const qrDataUrl = await QRCode.toDataURL(data, {
    margin,
    width,
    color: { dark: color, light: background },
    errorCorrectionLevel: "M",
  });
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = width;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, width);
      ctx.drawImage(img, 0, 0, width, width);
      // Center logo circle
      const r = width * 0.072;
      ctx.fillStyle = logoBg || background;
      ctx.beginPath();
      ctx.arc(width / 2, width / 2, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = logoFg || color;
      ctx.font = `bold ${Math.round(width * 0.076)}px Arial`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(logoText, width / 2, width / 2 + width * 0.005);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = reject;
    img.src = qrDataUrl;
  });
}