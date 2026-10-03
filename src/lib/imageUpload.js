// Shared preparation for member-uploaded photos.
//
// Policy preserved: only JPEG / PNG / WebP are uploaded, and never more than
// 10 MB. iPhone photos default to HEIC/HEIF, which most browsers cannot upload
// as-is — when the browser can decode it we convert to JPEG in-page, and when it
// cannot we fail with an actionable message instead of silently doing nothing.

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

// What the picker offers. HEIC/HEIF are listed so iPhone users can select their
// real camera photos; they are converted (never uploaded raw) before storage.
export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif,image/*";

const DIRECT_TYPES = ["image/jpeg", "image/png", "image/webp"];
const HEIC_TYPES = ["image/heic", "image/heif", "image/heic-sequence", "image/heif-sequence"];
const IMAGE_EXT = /\.(jpe?g|png|webp|heic|heif)$/i;
const HEIC_EXT = /\.(heic|heif)$/i;

export class ImageUploadError extends Error {}

const isHeic = (file) => HEIC_TYPES.includes(file.type) || HEIC_EXT.test(file.name || "");
const isImageCandidate = (file) =>
  (file.type ? file.type.startsWith("image/") : isHeic(file)) || IMAGE_EXT.test(file.name || "");

const formatMb = (bytes) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const loadImage = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("decode_failed")); };
    img.src = url;
  });

// Downscales to a sane longest edge and re-encodes as JPEG, stepping quality
// down so the result stays inside the 10 MB limit.
const toJpegFile = async (file, img) => {
  const longest = Math.max(img.naturalWidth || 0, img.naturalHeight || 0) || 2400;
  const scale = Math.min(1, 2400 / longest);
  const width = Math.max(1, Math.round((img.naturalWidth || 2400) * scale));
  const height = Math.max(1, Math.round((img.naturalHeight || 2400) * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx || !canvas.toBlob) throw new ImageUploadError("Your browser can't prepare this photo. Try a JPG, PNG, or WebP.");
  ctx.drawImage(img, 0, 0, width, height);
  const encode = (quality) =>
    new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/jpeg", quality));
  let blob = await encode(0.9);
  if (blob && blob.size > MAX_UPLOAD_BYTES) blob = await encode(0.7);
  if (!blob) throw new ImageUploadError("Your browser can't prepare this photo. Try a JPG, PNG, or WebP.");
  const name = (file.name || "photo").replace(/\.[^.]+$/, "") + ".jpg";
  return new File([blob], name, { type: "image/jpeg" });
};

/**
 * Returns { file, converted } ready for storage, or throws ImageUploadError with
 * a message the member can act on. Never returns a file over 10 MB.
 */
export async function prepareImageForUpload(file) {
  if (!file) throw new ImageUploadError("Choose a photo to upload.");
  if (!isImageCandidate(file)) throw new ImageUploadError("That file isn't a photo. Choose a JPG, PNG, or WebP.");

  const directType = DIRECT_TYPES.includes(file.type);
  if (directType && file.size <= MAX_UPLOAD_BYTES) return { file, converted: false };

  let converted;
  try {
    converted = await toJpegFile(file, await loadImage(file));
  } catch (cause) {
    if (cause instanceof ImageUploadError) throw cause;
    if (isHeic(file)) {
      throw new ImageUploadError(
        `This iPhone photo (${file.type || "HEIC"}) couldn't be converted on your device. In Photos, Share → Save as JPEG (or set Settings → Camera → Formats → Most Compatible), then upload it here.`
      );
    }
    throw new ImageUploadError(`We couldn't read that photo. Try a JPG, PNG, or WebP under 10 MB.`);
  }

  if (converted.size > MAX_UPLOAD_BYTES) {
    throw new ImageUploadError(`That photo is ${formatMb(converted.size)} even after resizing — the limit is 10 MB. Try a smaller photo.`);
  }
  return { file: converted, converted: !directType };
}