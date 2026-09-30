// Baddie Shorts quota + usage accounting — server-side only.
//
// Enforcement is server-side and happens BEFORE a direct upload URL is issued
// and again when provider metadata arrives. Client-reported size/duration is
// never trusted on its own.
//
// `monthly_provider_spend_cents` is an ESTIMATE used only to stop runaway
// provider cost; it is not a bill and not a verified figure.

import { SHORTS_ORG_ID } from "./shortsConfig.ts";

export function utcDayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export async function getUsageRow(base44: any, userId: string, day = utcDayKey()) {
  const rows = await base44.asServiceRole.entities.ShortUsage.filter({ user_id: userId, day }, "-created_date", 1);
  return rows[0] || null;
}

export async function bumpUsage(base44: any, userId: string, deltas: Record<string, number>) {
  const day = utcDayKey();
  const row = await getUsageRow(base44, userId, day);
  const next = {
    organization_id: SHORTS_ORG_ID,
    user_id: userId,
    day,
    uploads: Number(row?.uploads || 0) + Number(deltas.uploads || 0),
    bytes_uploaded: Number(row?.bytes_uploaded || 0) + Number(deltas.bytes_uploaded || 0),
    playback_sessions: Number(row?.playback_sessions || 0) + Number(deltas.playback_sessions || 0),
    events_recorded: Number(row?.events_recorded || 0) + Number(deltas.events_recorded || 0),
    storage_bytes: Math.max(0, Number(row?.storage_bytes || 0) + Number(deltas.storage_bytes || 0)),
  };
  await base44.asServiceRole.entities.ShortUsage.upsert([next], { key: ["user_id", "day"] });
  return next;
}

export async function accountStorageBytes(base44: any, userId: string): Promise<number | null> {
  try {
    const result = await base44.asServiceRole.entities.BaddieShort.aggregate({
      query: { creator_user_id: userId, status: { $ne: "removed" } },
      sum: ["file_bytes"],
    });
    const row: any = (result?.rows || [])[0];
    return Number(row?.sum_file_bytes || 0);
  } catch {
    return null; // caller fails closed rather than guessing
  }
}

export async function countInFlightUploads(base44: any, userId: string): Promise<number> {
  return base44.asServiceRole.entities.BaddieShort.count({
    creator_user_id: userId,
    status: { $in: ["uploading", "processing"] },
  });
}

export type QuotaResult = { ok: boolean; error?: string; usage?: any };

export async function checkUploadQuota(
  base44: any,
  userId: string,
  declaredBytes: number,
  config: any
): Promise<QuotaResult> {
  if (Number(config.monthly_provider_spend_cents || 0) >= Number(config.monthly_provider_budget_cents || 0)) {
    return { ok: false, error: "provider_budget_review_required" };
  }
  const usage = await getUsageRow(base44, userId);
  if (Number(usage?.uploads || 0) >= Number(config.daily_upload_limit)) {
    return { ok: false, error: "daily_upload_limit_reached", usage };
  }
  const inFlight = await countInFlightUploads(base44, userId);
  if (inFlight >= Number(config.concurrent_uploads)) {
    return { ok: false, error: "concurrent_upload_limit_reached", usage };
  }
  const stored = await accountStorageBytes(base44, userId);
  if (stored === null) return { ok: false, error: "quota_check_unavailable", usage };
  if (stored + Number(declaredBytes || 0) > Number(config.max_account_storage_bytes)) {
    return { ok: false, error: "account_storage_limit_reached", usage };
  }
  return { ok: true, usage };
}

export async function checkPlaybackQuota(base44: any, userId: string, config: any): Promise<QuotaResult> {
  const usage = await getUsageRow(base44, userId);
  if (Number(usage?.playback_sessions || 0) >= Number(config.daily_playback_allowance)) {
    return { ok: false, error: "daily_playback_allowance_reached", usage };
  }
  return { ok: true, usage };
}

/** Estimated provider cost accrual for budget guarding (not billing). */
export async function recordProviderSpendCents(base44: any, configRecordId: string | null, cents: number) {
  if (!configRecordId || !cents) return;
  try {
    await base44.asServiceRole.entities.ShortsConfig.updateMany(
      { id: configRecordId },
      { $inc: { monthly_provider_spend_cents: Math.round(cents) } }
    );
  } catch {
    // budget accounting must never break a webhook acknowledgement
  }
}