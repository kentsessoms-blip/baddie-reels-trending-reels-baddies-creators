// Baddie AI — credit metering, rate limits and the action log.
//
// Every AI action that a member (or a visitor using their receptionist) spends
// writes one AiUsageEvent row. That row is metadata only: feature, model, tier,
// estimated tokens, latency, outcome and a hashed visitor id. No prompt text,
// no answers and no lead details are ever stored here, so the log stays useful
// for debugging and cost reporting without holding personal content.

import { AI_ORG, monthKey, dayKey, monthResetIso, monthlyLimitFor } from './aiConfig.ts';

const HOUR_MS = 3600000;
const DAY_MS = 86400000;

export async function countUsage(base44: any, query: Record<string, any>): Promise<number> {
  try {
    const n = await base44.asServiceRole.entities.AiUsageEvent.count(query);
    return Number.isFinite(Number(n)) ? Number(n) : 0;
  } catch (_err) {
    return 0;
  }
}

export async function meterFor(base44: any, opts: {
  userId: string;
  entitlement: any;
  config: any;
  nowMs?: number;
}) {
  const nowMs = opts.nowMs || Date.now();
  const month = monthKey(nowMs);
  const used = await countUsage(base44, {
    user_id: String(opts.userId),
    month_key: month,
    status: 'completed',
  });
  const limit = monthlyLimitFor(opts.config, opts.entitlement);
  const remaining = Math.max(0, limit - used);
  const percent = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : (used > 0 ? 100 : 0);
  const warnAt = Number(opts.config?.warn_threshold_percent) || 80;
  const state = limit <= 0
    ? 'blocked_free'
    : remaining <= 0
      ? 'blocked'
      : percent >= warnAt
        ? 'warning'
        : 'ok';
  return {
    used,
    limit,
    remaining,
    percent,
    state,
    warn_at_percent: warnAt,
    month_key: month,
    resets_at: monthResetIso(nowMs),
    plan_label: opts.entitlement?.plan_label || 'Free',
    premium: !!opts.entitlement?.premium,
  };
}

async function countInWindow(base44: any, query: Record<string, any>, windowMs: number, nowMs: number) {
  return countUsage(base44, {
    ...query,
    created_date: { $gte: new Date(nowMs - windowMs).toISOString() },
  });
}

// The single gate every premium member AI action passes through.
export async function checkMemberAction(opts: {
  base44: any;
  userId: string;
  entitlement: any;
  config: any;
  state: any;
  feature: string;
  nowMs?: number;
}) {
  const nowMs = opts.nowMs || Date.now();
  const meter = await meterFor(opts.base44, {
    userId: opts.userId,
    entitlement: opts.entitlement,
    config: opts.config,
    nowMs,
  });
  if (!opts.entitlement?.premium) {
    return { allowed: false, code: 'premium_required', message: 'Baddie AI is part of Premium.', meter };
  }
  if (opts.state?.ai_access === 'suspended') {
    return {
      allowed: false,
      code: 'ai_suspended',
      message: 'AI access is paused on this account. Contact support if you think that is wrong.',
      meter,
    };
  }
  if (meter.remaining <= 0) {
    return {
      allowed: false,
      code: 'limit_reached',
      message: `You have used all ${meter.limit} AI actions this month.`,
      meter,
    };
  }
  const hourly = await countInWindow(opts.base44, { user_id: String(opts.userId), source: 'member' }, HOUR_MS, nowMs);
  if (hourly >= Number(opts.config?.member_actions_per_hour ?? 40)) {
    return {
      allowed: false,
      code: 'rate_hour',
      message: 'That is a lot at once — hourly AI limit reached. Try again shortly.',
      meter,
    };
  }
  const daily = await countInWindow(opts.base44, { user_id: String(opts.userId), source: 'member' }, DAY_MS, nowMs);
  if (daily >= Number(opts.config?.member_actions_per_day ?? 120)) {
    return {
      allowed: false,
      code: 'rate_day',
      message: 'Daily AI limit reached. It resets tomorrow.',
      meter,
    };
  }
  return { allowed: true, code: 'ok', message: '', meter };
}

export async function checkVisitorQuestion(opts: {
  base44: any;
  ipHash: string;
  profileId: string;
  config: any;
  nowMs?: number;
}) {
  const nowMs = opts.nowMs || Date.now();
  if (!opts.ipHash) return { allowed: true, code: 'ok', message: '' };
  const recent = await countInWindow(
    opts.base44,
    { visitor_ip_hash: opts.ipHash, feature: 'receptionist' },
    HOUR_MS,
    nowMs,
  );
  if (recent >= Number(opts.config?.visitor_questions_per_hour ?? 20)) {
    return {
      allowed: false,
      code: 'rate_ip',
      message: 'Too many questions from this connection. Try again in a little while.',
    };
  }
  return { allowed: true, code: 'ok', message: '' };
}

export async function checkVisitorLead(opts: {
  base44: any;
  ipHash: string;
  profileId: string;
  config: any;
  nowMs?: number;
}) {
  const nowMs = opts.nowMs || Date.now();
  if (opts.ipHash) {
    const recent = await countInWindow(
      opts.base44,
      { visitor_ip_hash: opts.ipHash, feature: 'receptionist_lead' },
      HOUR_MS,
      nowMs,
    );
    if (recent >= Number(opts.config?.visitor_leads_per_hour ?? 5)) {
      return { allowed: false, code: 'rate_ip', message: 'Too many submissions from this connection.' };
    }
  }
  const today = await countUsage(opts.base44, {
    profile_id: String(opts.profileId),
    feature: 'receptionist_lead',
    day_key: dayKey(nowMs),
  });
  if (today >= Number(opts.config?.lead_daily_cap ?? 25)) {
    return { allowed: false, code: 'daily_cap', message: 'This profile has reached its daily lead limit.' };
  }
  return { allowed: true, code: 'ok', message: '' };
}

export async function recordUsage(base44: any, payload: Record<string, any>) {
  const nowMs = payload?.nowMs || Date.now();
  const tokensIn = Math.max(0, Math.round(Number(payload?.tokens_in_est) || 0));
  const tokensOut = Math.max(0, Math.round(Number(payload?.tokens_out_est) || 0));
  const userId = String(payload?.user_id || '');
  try {
    return await base44.asServiceRole.entities.AiUsageEvent.create({
      organization_id: AI_ORG,
      user_id: userId,
      profile_id: String(payload?.profile_id || ''),
      feature: payload?.feature || 'other',
      source: payload?.source || 'member',
      model: String(payload?.model || '').slice(0, 60),
      model_tier: payload?.model_tier || 'none',
      status: payload?.status || 'completed',
      block_reason: String(payload?.block_reason || '').slice(0, 120),
      tokens_in_est: tokensIn,
      tokens_out_est: tokensOut,
      total_tokens_est: tokensIn + tokensOut,
      latency_ms: Math.max(0, Math.round(Number(payload?.latency_ms) || 0)),
      month_key: monthKey(nowMs),
      day_key: dayKey(nowMs),
      member_day_key: `${userId}:${dayKey(nowMs)}`.slice(0, 60),
      visitor_ip_hash: String(payload?.visitor_ip_hash || '').slice(0, 40),
      error_code: String(payload?.error_code || '').slice(0, 120),
    });
  } catch (error) {
    // Logging must never break the member-facing action it describes.
    console.warn('ai_usage_log_failed', String((error as any)?.message || '').slice(0, 160));
    return null;
  }
}

// One helper so every AI surface reports tokens the same honest way: these are
// ESTIMATES derived from prompt/response length, because the model call does not
// return a usage object.
export function usageFields(result: any) {
  return {
    model: result?.model || '',
    model_tier: result?.tier || 'none',
    tokens_in_est: result?.tokens_in_est || 0,
    tokens_out_est: result?.tokens_out_est || 0,
    latency_ms: result?.latency_ms || 0,
  };
}