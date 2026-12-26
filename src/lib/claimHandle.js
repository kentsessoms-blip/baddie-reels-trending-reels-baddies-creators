export const CLAIM_HANDLE_KEY = "baddielink_username";

// A signup hint only; the authenticated server still checks availability.
export const normalizeClaimHandle = value => String(value || "").trim().toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 24);
export const readClaimHandle = (storage = typeof sessionStorage === "undefined" ? null : sessionStorage) => {
  try { const value = normalizeClaimHandle(storage?.getItem(CLAIM_HANDLE_KEY)); return value.length >= 2 ? value : ""; } catch { return ""; }
};
export function rememberClaimHandle(value, storage = typeof sessionStorage === "undefined" ? null : sessionStorage) {
  const handle = normalizeClaimHandle(value);
  if (handle.length < 2) return false;
  try { if (!storage) return false; storage.setItem(CLAIM_HANDLE_KEY, handle); return true; } catch { return false; }
}
export function clearClaimHandle(storage = typeof sessionStorage === "undefined" ? null : sessionStorage) {
  try { storage?.removeItem(CLAIM_HANDLE_KEY); } catch { /* No storage available. */ }
}