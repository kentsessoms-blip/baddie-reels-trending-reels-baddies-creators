import { base44 } from '@/api/base44Client';

// Shared frontend helpers for the Baddie AI suite.

export const AI_PLATFORMS = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'x', label: 'X' },
  { value: 'threads', label: 'Threads' },
  { value: 'pinterest', label: 'Pinterest' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'snapchat', label: 'Snapchat' },
];

export const AI_TONES = ['bold & confident', 'soft & sweet', 'funny', 'luxury', 'edgy', 'professional'];

export const AI_KINDS = [
  { value: 'captions', label: 'Captions' },
  { value: 'hooks', label: 'Hooks' },
  { value: 'ideas', label: 'Content ideas' },
];

// Every AI call returns { ok, data, code, message, meter } so callers never have
// to guess whether the failure arrived as a 4xx or a 200-with-error body.
export async function callAiFn(name, payload = {}) {
  let res;
  try {
    res = await base44.functions.invoke(name, payload);
  } catch (err) {
    res = err?.response || {};
  }
  const data = res?.data || {};
  return {
    ok: !data.error,
    data,
    code: data.code || '',
    message: data.error || '',
    meter: data.meter || null,
  };
}

export function callAi(payload) {
  return callAiFn('runBaddieAi', payload);
}

export async function copyText(text, toast) {
  try {
    await navigator.clipboard.writeText(String(text ?? ''));
    toast?.({ title: 'Copied to clipboard' });
    return true;
  } catch {
    toast?.({ title: 'Copy failed — select the text and copy it manually', variant: 'destructive' });
    return false;
  }
}

export function formatMeterReset(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

export function describeAiError(code) {
  switch (code) {
    case 'premium_required':
      return 'Baddie AI is part of Premium. Free accounts get the setup wizard that comes with card activation.';
    case 'limit_reached':
      return 'You have used every AI action this month. Upgrade or wait for the reset.';
    case 'rate_hour':
      return 'That is a lot at once — give it a few minutes.';
    case 'rate_day':
      return 'Daily AI limit reached. It resets tomorrow.';
    case 'ai_suspended':
      return 'AI access is paused on this account. Contact support if you think that is wrong.';
    case 'consent_required':
      return 'Event Discovery needs your consent before it queries the events feed.';
    case 'feature_disabled':
      return 'This AI feature is switched off right now.';
    case 'blocked_by_safety':
      return 'Our safety rules blocked that request.';
    default:
      return '';
  }
}