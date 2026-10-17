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

export function putFileToMux(url, file, { onProgress, signal } = {}) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(e.loaded, e.total);
    };
    xhr.onload = () => xhr.status >= 200 && xhr.status < 300 ? resolve(true) : reject(new Error(`upload_failed (${xhr.status})`));
    xhr.onerror = () => reject(new Error("upload_failed"));
    xhr.onabort = () => reject(new Error("upload_cancelled"));
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", file.type || "video/mp4");
    if (signal) {
      if (signal.aborted) { xhr.abort(); return; }
      signal.addEventListener("abort", () => xhr.abort(), { once: true });
    }
    xhr.send(file);
  });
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