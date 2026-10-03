import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { secrets } from 'base44:runtime';
import forge from 'npm:node-forge@1.3.1';
import JSZip from 'npm:jszip@3.10.1';
import {
  sanitizeUsername, canonicalProfileUrl, checkEntitlement,
  checkProfileShareable, checkProfileData, profileVersionHash,
  checkRateLimit, auditEntry, planLabel
} from '../../shared/walletUtils.ts';

const BRAND_LOGO_URL = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/09f946f2b_baddiecard.png";

async function fetchImage(url: string): Promise<Uint8Array | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("png") && !ct.includes("jpeg") && !ct.includes("jpg")) return null;
    const buf = await res.arrayBuffer();
    return new Uint8Array(buf);
  } catch { return null; }
}

function sha1Hex(data: Uint8Array): string {
  const md = forge.md.sha1.create();
  md.update(forge.util.createBuffer(Array.from(data).map((b: number) => String.fromCharCode(b)).join("")));
  return md.digest().toHex();
}

function extractP12(p12Base64: string, password: string) {
  const der = forge.util.decode64(p12Base64);
  const asn1 = forge.asn1.fromDer(der);
  const p12 = forge.pkcs12.pkcs12FromAsn1(asn1, false, password);
  const certBags = p12.getBags({ bagType: forge.pki.oids.certBag })[forge.pki.oids.certBag] || [];
  const encryptedKeyBags = p12.getBags({ bagType: forge.pki.oids.pkcs8ShroudedKeyBag })[forge.pki.oids.pkcs8ShroudedKeyBag] || [];
  const plainKeyBags = p12.getBags({ bagType: forge.pki.oids.keyBag })[forge.pki.oids.keyBag] || [];
  const passKey = [...encryptedKeyBags, ...plainKeyBags].find((bag: any) => bag.key)?.key;
  const passCert = passKey && certBags.find((bag: any) =>
    bag.cert?.publicKey?.n && bag.cert?.publicKey?.e &&
    bag.cert.publicKey.n.equals(passKey.n) && bag.cert.publicKey.e.equals(passKey.e)
  )?.cert;
  if (!passCert || !passKey) throw new Error("Could not extract a matching certificate and private key from P12");
  return { cert: passCert, key: passKey };
}

function loadWwdrCert(base64: string) {
  const der = forge.util.decode64(base64);
  const asn1 = forge.asn1.fromDer(der);
  return forge.pki.certificateFromAsn1(asn1);
}

function signManifest(manifestJson: string, passCert: any, passKey: any, wwdrCert: any): Uint8Array {
  const p7 = forge.pkcs7.createSignedData();
  p7.content = forge.util.createBuffer(manifestJson, "utf8");
  p7.addCertificate(passCert);
  p7.addCertificate(wwdrCert);
  p7.addSigner({
    key: passKey, certificate: passCert, digestAlgorithm: forge.pki.oids.sha1,
    authenticatedAttributes: [
      { type: forge.pki.oids.contentType, value: forge.pki.oids.data },
      { type: forge.pki.oids.messageDigest },
      { type: forge.pki.oids.signingTime, value: new Date() }
    ]
  });
  p7.sign({ detached: true });
  const derBytes = forge.asn1.toDer(p7.toAsn1()).getBytes();
  const bytes = new Uint8Array(derBytes.length);
  for (let i = 0; i < derBytes.length; i++) bytes[i] = derBytes.charCodeAt(i);
  return bytes;
}

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
    const profile = profiles[0];
    if (!profile) return Response.json({ error: "Profile not found" }, { status: 404 });

    const entitlement = checkEntitlement(profile);
    if (!entitlement.entitled) return Response.json({ error: entitlement.reason, code: "not_entitled" }, { status: 403 });

    const payload = await req.json().catch(() => ({}));
    if (payload.validation_only === true) {
      if (user.role !== "admin") return Response.json({ error: "Administrator access required." }, { status: 403 });
      try {
        const part1 = secrets.get("APPLE_WALLET_PFX_PART_1");
        const part2 = secrets.get("APPLE_WALLET_PFX_PART_2");
        const password = secrets.get("APPLE_PASS_CERT_PASSWORD");
        if (!part1 || !part2 || password == null) {
          return Response.json({ error: "PFX validation failed: required credentials are not configured." }, { status: 503 });
        }
        extractP12(part1 + part2, password);
        return Response.json({ success: true });
      } catch {
        return Response.json({ error: "PFX validation failed: the configured PFX could not be parsed with its password, or no matching certificate and private key were found." }, { status: 400 });
      }
    }

    const shareable = checkProfileShareable(profile);
    if (!shareable.shareable) return Response.json({ error: shareable.reason, code: "profile_not_shareable" }, { status: 403 });

    const dataCheck = checkProfileData(profile);
    if (!dataCheck.valid) return Response.json({ error: dataCheck.reason, code: "invalid_profile" }, { status: 400 });

    const username = sanitizeUsername(profile.username)!;
    const canonicalUrl = canonicalProfileUrl(username);

    const existing = await base44.entities.WalletPass.filter({ user_id: user.id, profile_id: profile.id, provider: "apple" });
    const existingPass = existing[0];
    const now = Date.now();
    const rl = checkRateLimit(existingPass, now);
    if (!rl.allowed) return Response.json({ error: rl.reason, code: "rate_limited" }, { status: 429 });

    // Check Apple credentials
    const passTypeId = secrets.get("APPLE_PASS_TYPE_ID");
    const teamId = secrets.get("APPLE_TEAM_ID");
    const p12Part1 = secrets.get("APPLE_WALLET_PFX_PART_1");
    const p12Part2 = secrets.get("APPLE_WALLET_PFX_PART_2");
    const p12Base64 = p12Part1 && p12Part2 ? p12Part1 + p12Part2 : null;
    const p12Password = secrets.get("APPLE_PASS_CERT_PASSWORD");
    const wwdrBase64 = secrets.get("APPLE_WWDR_CERT_BASE64");

    const missingSecrets = [
      ["APPLE_PASS_TYPE_ID", passTypeId], ["APPLE_TEAM_ID", teamId],
      ["APPLE_WALLET_PFX_PART_1", p12Part1], ["APPLE_WALLET_PFX_PART_2", p12Part2],
      ["APPLE_PASS_CERT_PASSWORD", p12Password], ["APPLE_WWDR_CERT_BASE64", wwdrBase64]
    ].filter(([, value]) => !value).map(([name]) => name);
    if (missingSecrets.length) {
      return Response.json({ setup_required: true, provider: "apple", missing_secrets: missingSecrets }, { status: 503 });
    }

    // Build pass.json
    const serialNumber = `baddie-${user.id}-${profile.id}`;
    const passJson = JSON.stringify({
      formatVersion: 1,
      passTypeIdentifier: passTypeId,
      teamIdentifier: teamId,
      organizationName: "BADDIE.CARDS",
      description: "Baddie Card",
      serialNumber,
      backgroundColor: "rgb(11,11,18)",
      foregroundColor: "rgb(255,255,255)",
      labelColor: "rgb(246,91,181)",
      logoText: "BADDIE.CARDS",
      barcode: {
        message: canonicalUrl,
        format: "PKBarcodeFormatQR",
        messageEncoding: "iso-8859-1",
        altText: `baddielink.me/${username}`
      },
      generic: {
        primaryFields: [{ key: "name", label: "Baddie", value: profile.display_name }],
        secondaryFields: [{ key: "handle", label: "Handle", value: `@${username}` }],
        auxiliaryFields: [{ key: "plan", label: "Plan", value: planLabel(entitlement.plan!) }]
      }
    });

    // Fetch images
    const logoBytes = await fetchImage(BRAND_LOGO_URL);
    const thumbnailBytes = profile.photo_url ? await fetchImage(profile.photo_url) : null;

    // Build manifest
    const files: Record<string, Uint8Array> = { "pass.json": new TextEncoder().encode(passJson) };
    if (logoBytes) { files["icon.png"] = logoBytes; files["logo.png"] = logoBytes; }
    if (thumbnailBytes) files["thumbnail.png"] = thumbnailBytes;

    const manifest: Record<string, string> = {};
    for (const [name, data] of Object.entries(files)) manifest[name] = sha1Hex(data);
    const manifestJson = JSON.stringify(manifest);

    // Sign
    const { cert, key } = extractP12(p12Base64, p12Password);
    const wwdrCert = loadWwdrCert(wwdrBase64);
    const signature = signManifest(manifestJson, cert, key, wwdrCert);

    // Zip
    const zip = new JSZip();
    zip.file("pass.json", passJson);
    zip.file("manifest.json", manifestJson);
    zip.file("signature", signature);
    for (const [name, data] of Object.entries(files)) {
      if (name !== "pass.json") zip.file(name, data);
    }
    const pkpassBytes = await zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });

    // Base64 encode for JSON response
    let pkpassBase64 = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < pkpassBytes.length; i += chunkSize) {
      pkpassBase64 += String.fromCharCode(...pkpassBytes.subarray(i, i + chunkSize));
    }
    pkpassBase64 = btoa(pkpassBase64);

    // Save/update WalletPass
    const nowIso = new Date().toISOString();
    const version = profileVersionHash(profile);
    const passData: any = {
      organization_id: secrets.get("BASE44_APP_ID") || "baddie-cards",
      user_id: user.id,
      profile_id: profile.id,
      provider: "apple",
      pass_type_identifier: passTypeId,
      provider_object_id: serialNumber,
      status: "active",
      canonical_profile_url: canonicalUrl,
      profile_version: version,
      generated_at: existingPass?.generated_at || nowIso,
      updated_at: nowIso,
      last_error: "",
      audit: [...(existingPass?.audit || []), auditEntry(existingPass ? "refreshed" : "created", "Apple Wallet pass generated")]
    };

    if (existingPass) {
      await base44.entities.WalletPass.update(existingPass.id, passData);
    } else {
      await base44.entities.WalletPass.create(passData);
    }

    return Response.json({ pkpass: pkpassBase64, filename: "baddie-card.pkpass", provider: "apple" });
  } catch (error) {
    console.error("Apple Wallet pass creation failed", { message: error.message });
    return Response.json({ error: "Unable to create Apple Wallet pass", code: "server_error" }, { status: 500 });
  }
}