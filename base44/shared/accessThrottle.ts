// Brute-force protection for private-profile passwords.
// Pure decisions (unit-tested); verifyProfileAccess stores one row per profile
// in ProfileAccessAttempt. After MAX_FAILURES wrong passwords inside WINDOW_MS
// the profile refuses every password (right or wrong) for LOCK_MS.

export const MAX_FAILURES = 10;
export const WINDOW_MS = 15 * 60 * 1000;
export const LOCK_MS = 15 * 60 * 1000;

export function isThrottled(row: any, now: number = Date.now()): boolean {
  const until = row?.locked_until ? Date.parse(row.locked_until) : NaN;
  return Number.isFinite(until) && until > now;
}

export function failurePatch(row: any, now: number = Date.now()) {
  const started = row?.window_started_at ? Date.parse(row.window_started_at) : NaN;
  const fresh = !Number.isFinite(started) || now - started > WINDOW_MS;
  const failures = (fresh ? 0 : Number(row?.failures || 0)) + 1;
  return {
    failures,
    window_started_at: new Date(fresh ? now : started).toISOString(),
    locked_until: failures >= MAX_FAILURES ? new Date(now + LOCK_MS).toISOString() : (row?.locked_until || null),
  };
}