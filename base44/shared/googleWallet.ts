// Server-side Google Wallet primitives for the supported Google Wallet generic pass.
// Official references:
//  - Issuer account + demo mode: https://developers.google.com/wallet/generic/getting-started/issuer-onboarding
//  - Service-account authentication: https://developers.google.com/wallet/generic/use-cases/auth
//  - Save-to-Wallet JWT: https://developers.google.com/wallet/generic/use-cases/jwt
//  - issuer.get (verification): https://developers.google.com/wallet/reference/rest/v1/issuer/get
//
// Scope note: this is the generic pass integration only. It is NOT phone-to-phone NFC and
// it does NOT use Smart Tap. A pass QR code is a link, never an access token.
//
// Secrets are read only in the backend functions and never returned to the client.

export const WALLET_SCOPE = "https://www.googleapis.com/auth/wallet_object.issuer";
export const WALLET_API_BASE = "https://walletobjects.googleapis.com/walletobjects/v1";
export const WALLET_CONSOLE_URL = "https://pay.google.com/business/console";

// Neutral, non-private target for the TEST pass QR. No member profile and no access token,
// so a test pass can never bypass the profile privacy gate.
export const TEST_QR_TARGET = "https://baddietap.base44.app/tap";

const MEMBER_CLASS_IMAGE = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/09f946f2b_baddiecard.png";

export type WalletEnv = {
  issuerId: string | null;
  classSuffix: string | null;
  origins: string[];
  sa: any | null;
  clientEmail: string | null;
  missing: string[];
  configured: boolean;
};

// Reads the owner-supplied configuration. Reports what is missing instead of guessing values.
export function readWalletEnv(get: (name: string) => string | null | undefined): WalletEnv {
  const issuerId = (get("GOOGLE_WALLET_ISSUER_ID") || "").trim() || null;
  const classSuffix = (get("GOOGLE_WALLET_CLASS_ID") || "").trim() || null;
  const origins = (get("GOOGLE_WALLET_ORIGINS") || "").split(",").map((s) => s.trim()).filter(Boolean);
  const saRaw = (get("GOOGLE_WALLET_SERVICE_ACCOUNT_JSON") || "").trim() || null;

  const missing: string[] = [];
  if (!saRaw) missing.push("Google Cloud service account JSON (GOOGLE_WALLET_SERVICE_ACCOUNT_JSON)");
  if (!issuerId) missing.push("Issuer ID from the Google Pay & Wallet console (GOOGLE_WALLET_ISSUER_ID)");
  if (!classSuffix) missing.push("Pass class suffix (GOOGLE_WALLET_CLASS_ID)");
  if (origins.length === 0) missing.push("Allowed save origins (GOOGLE_WALLET_ORIGINS)");

  let sa: any = null;
  let clientEmail: string | null = null;
  if (saRaw) {
    try {
      sa = JSON.parse(saRaw);
      clientEmail = sa?.client_email || null;
      if (!sa?.client_email || !sa?.private_key || !sa?.token_uri) {
        missing.push("Service account JSON is missing client_email, private_key or token_uri");
        sa = null;
      }
    } catch {
      missing.push("Service account JSON could not be parsed");
    }
  }

  return { issuerId, classSuffix, origins, sa, clientEmail, missing, configured: missing.length === 0 };
}

// Never let credential material or a raw Google payload reach a log or an error message.
export function safeGoogleError(status: number, body: any): string {
  const err = body?.error;
  const code = err?.status || err?.code || `HTTP ${status}`;
  let message = String(err?.message || "");
  message = message
    .replace(/-----BEGIN[\s\S]*$/i, "")
    .replace(/private[_ ]?key/gi, "credential")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);
  return message ? `${code}: ${message}` : `HTTP ${status}`;
}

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

// Service-account access token, server-side only. The signed key never leaves the backend.
export async function getWalletAccessToken(sa: any): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "RS256", typ: "JWT", kid: sa.private_key_id };
  const payload = {
    iss: sa.client_email,
    scope: WALLET_SCOPE,
    aud: sa.token_uri,
    iat: now,
    exp: now + 3600,
  };
  const data = `${b64Url(JSON.stringify(header))}.${b64Url(JSON.stringify(payload))}`;
  const sig = await signRs256(data, sa.private_key);
  const res = await fetch(sa.token_uri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${data}.${sig}`,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.access_token) throw new Error(safeGoogleError(res.status, body));
  return body.access_token;
}

// Live check that the service account is authorized for this issuer.
export async function verifyIssuerAccess(accessToken: string, issuerId: string) {
  const res = await fetch(`${WALLET_API_BASE}/issuer/${encodeURIComponent(issuerId)}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, status: res.status, detail: safeGoogleError(res.status, body), name: null };
  return { ok: true, status: res.status, detail: "Service account is authorized for this issuer.", name: body?.name || null };
}

// Idempotent create-or-update: retries and repeated calls never duplicate a class or object.
async function upsertResource(accessToken: string, resource: string, fullId: string, payload: any): Promise<string> {
  const auth = { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" };
  const url = `${WALLET_API_BASE}/${resource}/${encodeURIComponent(fullId)}`;
  const head = await fetch(url, { headers: auth });
  if (head.status === 404) {
    const created = await fetch(`${WALLET_API_BASE}/${resource}`, { method: "POST", headers: auth, body: JSON.stringify(payload) });
    if (!created.ok) throw new Error(safeGoogleError(created.status, await created.json().catch(() => ({}))));
    return "created";
  }
  if (!head.ok) throw new Error(safeGoogleError(head.status, await head.json().catch(() => ({}))));
  const updated = await fetch(url, { method: "PUT", headers: auth, body: JSON.stringify(payload) });
  if (!updated.ok) throw new Error(safeGoogleError(updated.status, await updated.json().catch(() => ({}))));
  return "updated";
}

export const ensureGenericClass = (token: string, id: string, payload: any) => upsertResource(token, "genericClass", id, payload);
export const ensureGenericObject = (token: string, id: string, payload: any) => upsertResource(token, "genericObject", id, payload);

// Short, stable, retry-safe resource suffixes (only [A-Za-z0-9_] after this transform).
export function stableSuffix(input: string): string {
  let h = 5381;
  for (let i = 0; i < input.length; i++) h = ((h << 5) + h) ^ input.charCodeAt(i);
  return (h >>> 0).toString(36);
}

export function memberObjectSuffix(userId: string, profileId: string): string {
  return `baddie_${userId}_${profileId}`.replace(/[^a-zA-Z0-9_]/g, "_").slice(0, 60);
}

export function testObjectSuffix(testerEmail: string): string {
  return `baddie_test_${stableSuffix(testerEmail.trim().toLowerCase())}`;
}

export function testClassSuffix(classSuffix: string): string {
  return `${classSuffix}_test`.slice(0, 60);
}

export function buildGenericClass(fullClassId: string, opts: { title?: string; subtitle?: string; imageUri?: string; linkUri?: string } = {}) {
  const title = opts.title || "BADDIE.CARDS";
  const payload: any = {
    id: fullClassId,
    textModulesData: [{ header: title, body: opts.subtitle || "Digital baddie card" }],
  };
  if (opts.linkUri) payload.linksModuleData = { uris: [{ uri: opts.linkUri, description: "Baddie.Cards" }] };
  if (opts.imageUri) {
    payload.imageModulesData = [{
      mainImage: {
        sourceUri: { uri: opts.imageUri },
        contentDescription: { defaultValue: { language: "en", value: title } },
      },
    }];
  }
  return payload;
}

// Member pass: only public profile fields. The QR points at the normal profile URL, so the
// privacy gate still applies and no access token is embedded.
export function buildMemberGenericObject(args: {
  fullObjectId: string;
  fullClassId: string;
  username: string;
  displayName: string;
  planLabel: string;
  canonicalUrl: string;
  photoUrl?: string;
}) {
  const payload: any = {
    id: args.fullObjectId,
    classId: args.fullClassId,
    state: "ACTIVE",
    cardTitle: { defaultValue: { language: "en", value: "BADDIE.CARDS" } },
    header: { defaultValue: { language: "en", value: `@${args.username}` } },
    subheader: { defaultValue: { language: "en", value: args.displayName } },
    textModulesData: [{ header: "Plan", body: args.planLabel }],
    linksModuleData: { uris: [{ uri: args.canonicalUrl, description: "View Baddie Page" }] },
    barcode: { type: "QR_CODE", value: args.canonicalUrl },
  };
  if (args.photoUrl) {
    payload.imageModulesData = [{ mainImage: { sourceUri: { uri: args.photoUrl } } }];
  }
  return payload;
}

// Explicitly labelled TEST pass. Minimal synthetic data: no member profile, contact,
// location or production identifier, and a QR that only opens a public page.
export function buildTestGenericObject(args: { fullObjectId: string; fullClassId: string; testerLabel: string }) {
  return {
    id: args.fullObjectId,
    classId: args.fullClassId,
    state: "ACTIVE",
    cardTitle: { defaultValue: { language: "en", value: "BADDIE.CARDS — TEST" } },
    header: { defaultValue: { language: "en", value: "TEST PASS — NOT A MEMBER CARD" } },
    subheader: { defaultValue: { language: "en", value: args.testerLabel } },
    textModulesData: [{
      header: "TEST ONLY",
      body: "Synthetic data. No member profile, contact or location data is linked to this pass.",
    }],
    barcode: { type: "QR_CODE", value: TEST_QR_TARGET },
    hexBackgroundColor: "#0b0b12",
  };
}

// Signs the "Save to Google Wallet" link. Signing happens only here, on the backend.
// The class is created through the API first, so the JWT only references the object.
export async function signSaveUrl(sa: any, origins: string[], genericObjects: any[]): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const claims: any = {
    iss: sa.client_email,
    aud: "google",
    typ: "savetowallet",
    iat: now,
    exp: now + 3600,
    origins,
    payload: { genericObjects },
  };
  const data = `${b64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${b64Url(JSON.stringify(claims))}`;
  const sig = await signRs256(data, sa.private_key);
  return `https://pay.google.com/gp/v/save/${data}.${sig}`;
}

export function memberClassImage(): string {
  return MEMBER_CLASS_IMAGE;
}