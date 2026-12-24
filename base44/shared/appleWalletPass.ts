import { secrets } from 'base44:runtime';
import { sha1Hex, signManifest } from './appleWalletSigning.ts';
import JSZip from 'npm:jszip@3.10.1';
import { extractP12, loadWwdrCert, verifyAppleChain } from './appleWalletCertificates.ts';
import { canonicalProfileUrl, planLabel } from './walletUtils.ts';

// Builds a signed Apple Wallet .pkpass for one Baddie profile. Shared by the
// member's own pass request and by the short-lived download link the phone
// opens, so both produce the identical pass.

const BRAND_LOGO_URL = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/09f946f2b_baddiecard.png";
// A fixed square 58x58 icon. Wallet refuses a pass that has no icon.png, so the
// brand logo is never substituted for it.
const PASS_ICON_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAADoAAAA6CAYAAADhu0ooAAAAfElEQVR4nO3VsQ2AMBAEQefO6D+mHqohhRYQeoR9nmDT00/0rfftWqH29wGgoKCgoImBpgWaFmhar6HnfnwaKCgoKOgTaNVh1fugoKCgQ+x7L6CgoKBTQ6sOq94HBQUFHWLfewEFBQWdAjpboGmBpgWaFmhaoGmBprUM9AY7CD6p29yaVwAAAABJRU5ErkJggg==';

export function readAppleWalletCredentials() {
  const passTypeId = (secrets.get("APPLE_PASS_TYPE_ID") || "").trim();
  const teamId = (secrets.get("APPLE_TEAM_ID") || "").trim();
  const part1 = secrets.get("APPLE_WALLET_PFX_PART_1");
  const part2 = secrets.get("APPLE_WALLET_PFX_PART_2");
  const password = secrets.get("APPLE_PASS_CERT_PASSWORD");
  const wwdrBase64 = secrets.get("APPLE_WWDR_CERT_BASE64");
  const missing = [
    ["APPLE_PASS_TYPE_ID", passTypeId], ["APPLE_TEAM_ID", teamId],
    ["APPLE_WALLET_PFX_PART_1", part1], ["APPLE_WALLET_PFX_PART_2", part2],
    ["APPLE_PASS_CERT_PASSWORD", password], ["APPLE_WWDR_CERT_BASE64", wwdrBase64]
  ].filter(([, value]) => !value).map(([name]) => name);
  return {
    passTypeId, teamId,
    p12Base64: part1 && part2 ? part1 + part2 : null,
    password, wwdrBase64, missing
  };
}

// A pass has to stay small to install quickly on a phone, so an oversized image
// is left out rather than shipped: Wallet then falls back to the icon and the
// logo text, which still looks right.
const MAX_IMAGE_BYTES = 300 * 1024;

async function fetchImage(url: string): Promise<Uint8Array | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("png") && !ct.includes("jpeg") && !ct.includes("jpg")) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength > MAX_IMAGE_BYTES) return null;
    return new Uint8Array(buf);
  } catch { return null; }
}

function passIconBytes(): Uint8Array {
  return Uint8Array.from(atob(PASS_ICON_BASE64), (c) => c.charCodeAt(0));
}

export async function buildAppleWalletPass({ profile, username, plan, serialNumber, creds }: any): Promise<Uint8Array> {
  const canonicalUrl = canonicalProfileUrl(username);
  const barcode = {
    message: canonicalUrl,
    format: "PKBarcodeFormatQR",
    messageEncoding: "iso-8859-1",
    altText: `baddielink.me/${username}`
  };
  const passJson = JSON.stringify({
    formatVersion: 1,
    passTypeIdentifier: creds.passTypeId,
    teamIdentifier: creds.teamId,
    organizationName: "BADDIE.CARDS",
    description: "Baddie Card",
    serialNumber,
    backgroundColor: "rgb(11,11,18)",
    foregroundColor: "rgb(255,255,255)",
    labelColor: "rgb(246,91,181)",
    logoText: "BADDIE.CARDS",
    barcode,
    barcodes: [barcode],
    generic: {
      primaryFields: [{ key: "name", label: "Baddie", value: profile.display_name }],
      secondaryFields: [{ key: "handle", label: "Handle", value: `@${username}` }],
      auxiliaryFields: [{ key: "plan", label: "Plan", value: planLabel(plan) }]
    }
  });

  const icon = passIconBytes();
  const logoBytes = await fetchImage(BRAND_LOGO_URL);
  const thumbnailBytes = profile.photo_url ? await fetchImage(profile.photo_url) : null;

  const files: Record<string, Uint8Array> = { "pass.json": new TextEncoder().encode(passJson) };
  files["icon.png"] = icon;
  files["icon@2x.png"] = icon;
  files["logo.png"] = logoBytes || icon;
  if (thumbnailBytes) files["thumbnail.png"] = thumbnailBytes;

  const manifest: Record<string, string> = {};
  for (const [name, data] of Object.entries(files)) manifest[name] = sha1Hex(data);
  const manifestJson = JSON.stringify(manifest);

  const { cert, key } = extractP12(creds.p12Base64, creds.password);
  const wwdrCert = loadWwdrCert(creds.wwdrBase64);
  await verifyAppleChain(cert, wwdrCert);
  const signature = signManifest(manifestJson, cert, key, wwdrCert);

  const zip = new JSZip();
  for (const [name, data] of Object.entries(files)) zip.file(name, data);
  zip.file("manifest.json", manifestJson);
  zip.file("signature", signature);
  return await zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}