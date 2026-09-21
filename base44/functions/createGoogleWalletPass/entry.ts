import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { secrets } from 'base44:runtime';
import {
  sanitizeUsername, canonicalProfileUrl, checkEntitlement,
  checkProfileShareable, checkProfileData, profileVersionHash,
  checkRateLimit, auditEntry, planLabel
} from '../../shared/walletUtils.ts';

function pemToDer(pem: string): ArrayBuffer {
  const b64 = pem.replace(/-----BEGIN [^-]+-----/g, "").replace(/-----END [^-]+-----/g, "").replace(/\s/g, "");
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

function b64Url(data: string | Uint8Array): string {
  let b64: string;
  if (typeof data === "string") b64 = btoa(data);
  else b64 = btoa(String.fromCharCode(...data));
  return b64.replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

async function signRs256(data: string, privateKeyPem: string): Promise<string> {
  const keyData = pemToDer(privateKeyPem);
  const key = await crypto.subtle.importKey("pkcs8", keyData, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(data));
  return b64Url(new Uint8Array(sig));
}

async function getAccessToken(sa: any): Promise<string> {
  const header = { alg: "RS256", typ: "JWT", kid: sa.private_key_id };
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    iss: sa.client_email,
    scope: "https://www.googleapis.com/auth/wallet_object.issuer",
    aud: sa.token_uri,
    iat: now,
    exp: now + 3600
  };
  const data = `${b64Url(JSON.stringify(header))}.${b64Url(JSON.stringify(payload))}`;
  const sig = await signRs256(data, sa.private_key);
  const jwt = `${data}.${sig}`;
  const res = await fetch(sa.token_uri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`
  });
  const body = await res.json();
  if (!body.access_token) throw new Error("Failed to get Google OAuth access token");
  return body.access_token;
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

    const shareable = checkProfileShareable(profile);
    if (!shareable.shareable) return Response.json({ error: shareable.reason, code: "profile_not_shareable" }, { status: 403 });

    const dataCheck = checkProfileData(profile);
    if (!dataCheck.valid) return Response.json({ error: dataCheck.reason, code: "invalid_profile" }, { status: 400 });

    const username = sanitizeUsername(profile.username)!;
    const canonicalUrl = canonicalProfileUrl(username);

    const existing = await base44.entities.WalletPass.filter({ user_id: user.id, profile_id: profile.id, provider: "google" });
    const existingPass = existing[0];
    const now = Date.now();
    const rl = checkRateLimit(existingPass, now);
    if (!rl.allowed) return Response.json({ error: rl.reason, code: "rate_limited" }, { status: 429 });

    // Check Google credentials
    const issuerId = secrets.get("GOOGLE_WALLET_ISSUER_ID");
    const classId = secrets.get("GOOGLE_WALLET_CLASS_ID");
    const saJson = secrets.get("GOOGLE_WALLET_SERVICE_ACCOUNT_JSON");
    const originsRaw = secrets.get("GOOGLE_WALLET_ORIGINS");

    if (!issuerId || !classId || !saJson || !originsRaw) {
      return Response.json({ setup_required: true, provider: "google" }, { status: 503 });
    }

    const sa = JSON.parse(saJson);
    const origins = originsRaw.split(",").map((s: string) => s.trim()).filter(Boolean);
    const fullClassId = `${issuerId}.${classId}`;
    const objectId = `baddie_${user.id}_${profile.id}`.replace(/[^a-zA-Z0-9_]/g, "_");
    const fullObjectId = `${issuerId}.${objectId}`;

    // Build class and object payloads
    const classPayload: any = {
      id: fullClassId,
      imageModulesData: [{
        mainImage: {
          sourceUri: { uri: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/09f946f2b_baddiecard.png" },
          contentDescription: { defaultValue: { language: "en", "value": "BADDIE.CARDS" } }
        }
      }],
      textModulesData: [{ header: "BADDIE.CARDS", body: "Your digital baddie card" }],
      linksModuleData: { uris: [{ uri: "https://baddie.cards", description: "Baddie.Cards" }] }
    };

    const objectPayload: any = {
      id: fullObjectId,
      classId: fullClassId,
      genericType: "GENERIC_TYPE1",
      cardTitle: { defaultValue: { language: "en", value: "BADDIE.CARDS" } },
      subheader: { defaultValue: { language: "en", value: profile.display_name } },
      header: { defaultValue: { language: "en", value: `@${username}` } },
      textModulesData: [{ header: "Plan", body: planLabel(entitlement.plan!) }],
      linksModuleData: { uris: [{ uri: canonicalUrl, description: "View Baddie Page" }] },
      barcode: { type: "BARCODE_TYPE_QR_CODE", value: canonicalUrl }
    };

    if (profile.photo_url) {
      objectPayload.imageModulesData = [{
        mainImage: { sourceUri: { uri: profile.photo_url } }
      }];
    }

    // Get OAuth token and push class + object to Google Wallet API
    const accessToken = await getAccessToken(sa);
    const apiBase = "https://walletobjects.googleapis.com/walletobjects/v1";

    await fetch(`${apiBase}/genericClass/${fullClassId}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify(classPayload)
    });

    await fetch(`${apiBase}/genericObject/${fullObjectId}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify(objectPayload)
    });

    // Generate Save to Google Wallet JWT
    const nowSec = Math.floor(Date.now() / 1000);
    const savePayload = {
      iss: sa.client_email,
      aud: "google",
      origins,
      iat: nowSec,
      exp: nowSec + 3600,
      payload: { genericObjects: [objectPayload], genericClasses: [classPayload] }
    };
    const header = { alg: "RS256", typ: "JWT" };
    const data = `${b64Url(JSON.stringify(header))}.${b64Url(JSON.stringify(savePayload))}`;
    const sig = await signRs256(data, sa.private_key);
    const saveJwt = `${data}.${sig}`;
    const saveUrl = `https://pay.google.com/gp/v/save/${saveJwt}`;

    // Save/update WalletPass
    const nowIso = new Date().toISOString();
    const version = profileVersionHash(profile);
    const passData: any = {
      organization_id: secrets.get("BASE44_APP_ID") || "baddie-cards",
      user_id: user.id,
      profile_id: profile.id,
      provider: "google",
      provider_class_id: fullClassId,
      provider_object_id: fullObjectId,
      status: "active",
      canonical_profile_url: canonicalUrl,
      profile_version: version,
      generated_at: existingPass?.generated_at || nowIso,
      updated_at: nowIso,
      last_error: "",
      audit: [...(existingPass?.audit || []), auditEntry(existingPass ? "refreshed" : "created", "Google Wallet pass generated")]
    };

    if (existingPass) {
      await base44.entities.WalletPass.update(existingPass.id, passData);
    } else {
      await base44.entities.WalletPass.create(passData);
    }

    return Response.json({ save_url: saveUrl, provider: "google" });
  } catch (error) {
    console.error("Google Wallet pass creation failed", { message: error.message });
    return Response.json({ error: "Unable to create Google Wallet pass", code: "server_error" }, { status: 500 });
  }
}