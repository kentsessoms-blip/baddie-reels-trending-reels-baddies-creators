// Server-side age self-attestation token utilities.
//
// IMPORTANT: This is a self-attestation, NOT age verification. A visitor clicks
// "I am 18 or older" and we issue a signed session token recording that click.
// It is trivially bypassable by anyone who is willing to lie. It exists only to
// gate casual access to 18+ profiles; it is not legal compliance and not proof
// of adulthood. Profiles that need stronger assurance set
// `requires_verified_age`, which intentionally blocks this path until a real
// age-verification provider is integrated.
import { secrets } from "base44:runtime";

const enc = new TextEncoder();
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours, session-scoped

function b64url(buf: ArrayBuffer): string {
  let bin = "";
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlToBuf(str: string): ArrayBuffer {
  let s = str.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  const bin = atob(s);
  const buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return buf.buffer;
}

async function hmacKey(): Promise<CryptoKey> {
  const secret = secrets.get("BASE44_APP_ID") || "baddie-age-gate-fallback";
  return crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function issueAgeToken(profileId: string): Promise<{ token: string; expires_at: string }> {
  const exp = Date.now() + TOKEN_TTL_MS;
  const payload = enc.encode(JSON.stringify({ profile_id: profileId, exp }));
  const key = await hmacKey();
  const sig = await crypto.subtle.sign("HMAC", key, payload);
  return { token: `${b64url(payload)}.${b64url(sig)}`, expires_at: new Date(exp).toISOString() };
}

export async function verifyAgeToken(token: string, profileId: string): Promise<boolean> {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB, sigB] = parts;
  let ok = false;
  try {
    const key = await hmacKey();
    ok = await crypto.subtle.verify("HMAC", key, b64urlToBuf(sigB), b64urlToBuf(payloadB));
  } catch {
    return false;
  }
  if (!ok) return false;
  try {
    const payload = JSON.parse(new TextDecoder().decode(b64urlToBuf(payloadB)));
    if (payload.profile_id !== profileId) return false;
    if (typeof payload.exp !== "number" || Date.now() > payload.exp) return false;
    return true;
  } catch {
    return false;
  }
}