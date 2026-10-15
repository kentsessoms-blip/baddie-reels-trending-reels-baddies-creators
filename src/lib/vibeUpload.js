import { base44 } from "@/api/base44Client";

// Client helpers for BaddieVibes native video uploads (Phase 2). The browser
// uploads the file straight to Mux using the signed URL createVibeUpload
// returns, then polls checkVibeAsset until the asset is ready. No Mux
// credentials ever reach the browser.

export const VIBE_ACCEPT = "video/mp4,video/quicktime,video/webm";
export const VIBE_MAX_BYTES = 200 * 1024 * 1024;
export const VIBE_MAX_SECONDS = 180;

export async function createVibeUpload({ profileId, file }) {
  const res = await base44.functions.invoke("createVibeUpload", {
    profile_id: profileId,
    file_name: file.name,
    mime: file.type,
    size_bytes: file.size,
  });
  return res?.data ?? res;
}

export async function putFileToMux(url, file) {
  const res = await fetch(url, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": file.type || "video/mp4" },
    signal: AbortSignal.timeout(300000),
  });
  if (!res.ok) throw new Error(`upload_failed (${res.status})`);
  return true;
}

export async function checkVibeAsset(reelId) {
  const res = await base44.functions.invoke("checkVibeAsset", { reel_id: reelId });
  return res?.data ?? res;
}

export async function deleteVibeAsset(reelId) {
  const res = await base44.functions.invoke("deleteVibeAsset", { reel_id: reelId });
  return res?.data ?? res;
}

export async function pollVibeUntilReady(reelId, { onUpdate, timeoutMs = 300000, intervalMs = 3000 } = {}) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const res = await checkVibeAsset(reelId);
    onUpdate?.(res);
    if (res?.error) throw new Error(res.error);
    if (res?.ready) return res;
    if (res?.asset_state === "error") throw new Error("processing_failed");
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error("timeout");
}