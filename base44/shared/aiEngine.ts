// Baddie AI — the single model call used by every AI feature.
//
// One place decides which model runs (cheap vs strong, see aiConfig), builds the
// request, and measures the call. Feature functions own their prompts; this
// module owns the transport, so routing, token estimation and latency reporting
// cannot drift apart between features.

import { modelForFeature } from './aiConfig.ts';

// The model call returns text, not a usage object, so token figures are
// estimated from prompt/response length (~4 characters per token) and are
// labelled as estimates everywhere they surface.
export function estimateTokens(input: any): number {
  const text = typeof input === 'string' ? input : JSON.stringify(input ?? '');
  return Math.max(1, Math.ceil(String(text || '').length / 4));
}

export function parseJson(text: any) {
  if (text && typeof text === 'object') return text;
  try {
    return JSON.parse(String(text ?? ''));
  } catch (_err) {
    return null;
  }
}

export function clampText(value: any, max: number): string {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export async function runAiTask(opts: {
  base44: any;
  config: any;
  feature: string;
  prompt: string;
  schema?: Record<string, any>;
  maxOutputChars?: number;
}) {
  const { model, tier } = modelForFeature(opts.config, opts.feature);
  const started = Date.now();
  const output = await opts.base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: opts.prompt,
    model,
    ...(opts.schema ? { response_json_schema: opts.schema } : {}),
  });
  const raw = typeof output === 'string' ? output : JSON.stringify(output ?? '');
  const text = raw.slice(0, opts.maxOutputChars || 8000);
  return {
    data: opts.schema ? parseJson(text) : text,
    text,
    model,
    tier,
    latency_ms: Date.now() - started,
    tokens_in_est: estimateTokens(opts.prompt),
    tokens_out_est: estimateTokens(text),
  };
}

// Shared voice rules for every Baddie AI feature: honest, never invented, never
// pretending to be the member's own words unless they approved them.
export const AI_HONESTY_RULES = [
  'Absolute honesty rules:',
  '- Use only the facts given to you in this prompt. Never invent clients, income, awards, brands, prices, locations, availability or services.',
  '- Never claim verification, partnerships, sponsorships or endorsements.',
  '- Never state or imply that anything has been sent, posted, published or booked.',
  '- No hashtags, no contact details, no links and no @handles inside generated profile text or captions.',
  '- If the facts do not cover the request, say what is missing instead of guessing.',
].join('\n');