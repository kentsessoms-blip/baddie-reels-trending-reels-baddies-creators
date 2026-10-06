// Signed, short-lived access grants for private profiles.
//
// A grant is issued by verifyProfileAccess ONLY after the server has verified a
// password or an approved identity. It is an HMAC-signed bearer token bound to:
//   - one profile id (cannot be reused on another profile),
//   - a fingerprint of the profile's access settings (changing the password,
//     visibility or private flag revokes every grant for that profile),
//   - an expiry (default 1 hour),
//   - the signing key (deactivating the key in ProfileAccessKey revokes all).
// A grant only unlocks the VISITOR projection. It never confers ownership.
//
// No runtime-only imports here: this module is unit-tested in plain Node.

const enc = new TextEncoder();
export const GRANT_TTL_MS = 60 * 60 * 1000;
const MAX_TOKEN_LENGTH = 1500;

function toB64Url(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(str: string): Uint8Array {
  let s = str.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function hmacKey(secret: string, usages: ("sign" | "verify")[]): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, usages);
}

// Changes whenever anything that defines "who may enter" changes.
export async function profileFingerprint(profile: any): Promise<string> {
  const basis = [
    profile?.id || "",
    profile?.visibility || "",
    profile?.is_private ? "1" : "0",
    profile?.profile_password || "",
  ].join("|");
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(basis));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 24);
}

export async function issueGrant(secret: string, profile: any, now: number = Date.now()): Promise<{ token: string; expires_at: string }> {
  if (!secret) throw new Error("missing_secret");
  const exp = now + GRANT_TTL_MS;
  const payload = enc.encode(JSON.stringify({ p: profile.id, f: await profileFingerprint(profile), e: exp }));
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", await hmacKey(secret, ["sign"]), payload));
  return { token: `${toB64Url(payload)}.${toB64Url(sig)}`, expires_at: new Date(exp).toISOString() };
}

export async function verifyGrant(secret: string, token: unknown, profile: any, now: number = Date.now()): Promise<boolean> {
  if (!secret || !profile?.id) return false;
  if (typeof token !== "string" || !token || token.length > MAX_TOKEN_LENGTH) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  try {
    const payloadBytes = fromB64Url(parts[0]);
    const sigBytes = fromB64Url(parts[1]);
    const ok = await crypto.subtle.verify("HMAC", await hmacKey(secret, ["verify"]), sigBytes, payloadBytes);
    if (!ok) return false;
    const payload = JSON.parse(new TextDecoder().decode(payloadBytes));
    if (payload.p !== profile.id) return false;
    if (typeof payload.e !== "number" || now > payload.e) return false;
    if (payload.f !== (await profileFingerprint(profile))) return false;
    return true;
  } catch {
    return false;
  }
}