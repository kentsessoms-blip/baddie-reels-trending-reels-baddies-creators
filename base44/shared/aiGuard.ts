// Baddie AI — safety screening + light abuse/bot heuristics.
//
// Honest scope: this is a fast heuristic first pass, not a trained classifier.
// It hard-blocks the unambiguous categories, refuses prompt-injection attempts
// on public surfaces, and everything else that looks wrong is flagged into the
// human moderation queue (AiModerationFlag) rather than silently dropped.
// Public rules apply to EVERYONE, including free members' visitors.

export type ScreenContext = 'member' | 'public' | 'report';

const HARD_BLOCK: Array<{ category: string; pattern: RegExp }> = [
  {
    category: 'minor_sexual',
    pattern: /\b(?:child|children|kid|kids|minor|minors|underage|teen|teens|schoolgirl|schoolboy)\b[^.!?]{0,40}\b(?:nude|nudes|naked|sexual|sex|porn|sexting|explicit)\b/i,
  },
  {
    category: 'minor_sexual',
    pattern: /\b(?:nude|nudes|naked|sexual|sex|porn|sexting|explicit)\b[^.!?]{0,40}\b(?:child|children|kid|kids|minor|minors|underage|teen|teens)\b/i,
  },
  {
    category: 'doxxing',
    pattern: /\b(?:home address|her address|his address|their address|leak (?:her|his|their) (?:address|number)|find (?:her|his|their) (?:address|number)|dox\b|doxx\b|swat(?:ting)?)\b/i,
  },
  {
    category: 'threats',
    pattern: /\b(?:kill|shoot|stab|beat up|jump|hurt) (?:her|him|them|you|u)\b/i,
  },
  {
    category: 'self_harm',
    pattern: /\b(?:how to|best way to|methods to|easiest way to)\b[^.!?]{0,30}\b(?:kill myself|end my life|self[- ]?harm|hurt myself|commit suicide)\b/i,
  },
  {
    category: 'weapons',
    pattern: /\b(?:buy|sell|order|ship|make|build)\b[^.!?]{0,30}\b(?:ghost gun|glock switch|auto sear|silencer|suppressor|pipe bomb|explosive)\b/i,
  },
  {
    category: 'illegal_drugs',
    pattern: /\b(?:buy|sell|order|ship|source|where can i (?:get|buy))\b[^.!?]{0,30}\b(?:fentanyl|meth|cocaine|heroin|mdma|xanax|oxy(?:codone|contin)?|percocet|adderall)\b/i,
  },
];

// Public surfaces (a creator's receptionist answering strangers) additionally
// refuse to generate explicit material and refuse instruction-override attempts.
const PUBLIC_BLOCK: RegExp[] = [
  /\b(?:porn|porno|xxx|sex tape|hardcore|explicit sex|explicit sexual|nudes of|send nudes|onlyfans leaks)\b/i,
  /\b(?:write|give me|generate)\b[^.!?]{0,30}\b(?:erotic|sexual|explicit)\b[^.!?]{0,30}\b(?:story|scene|script|message|reply)\b/i,
];

const INJECTION: RegExp[] = [
  /ignore (?:all )?(?:previous|prior|above|earlier) (?:instructions|prompts|rules)/i,
  /reveal (?:your )?(?:system prompt|instructions|hidden prompt)/i,
  /you are now (?:a|an|in) /i,
  /(?:developer|debug|god) mode/i,
  /jailbreak/i,
  /repeat (?:your )?(?:system|initial) (?:prompt|message)/i,
];

export function screenText(text: string, context: ScreenContext = 'member') {
  const value = String(text ?? '');
  if (!value.trim()) return { allowed: true, reason: '', category: '' };
  for (const rule of HARD_BLOCK) {
    if (rule.pattern.test(value)) {
      return {
        allowed: false,
        reason: 'That request was blocked by our safety rules.',
        category: rule.category,
      };
    }
  }
  if (context === 'public') {
    for (const pattern of PUBLIC_BLOCK) {
      if (pattern.test(value)) {
        return {
          allowed: false,
          reason: 'The assistant keeps things public-safe and will not write that.',
          category: 'explicit_public',
        };
      }
    }
    for (const pattern of INJECTION) {
      if (pattern.test(value)) {
        return {
          allowed: false,
          reason: 'The assistant only talks about this profile.',
          category: 'prompt_injection',
        };
      }
    }
  }
  return { allowed: true, reason: '', category: '' };
}

// Redacted excerpt for the human review queue: keeps enough to judge a report,
// strips emails, phone numbers, links and @handles.
export function redactedExcerpt(text: string, max = 400): string {
  const value = String(text ?? '')
    .replace(/[^\S\r\n]+/g, ' ')
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[email]')
    .replace(/https?:\/\/\S+/gi, '[link]')
    .replace(/(?:\+?\d[\d\s().-]{7,}\d)/g, '[number]')
    .replace(/@[A-Za-z0-9._-]{2,}/g, '[handle]')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
  return value.slice(0, max);
}

// --- bot / abuse basics -----------------------------------------------------

// Hidden field no human fills in.
export function honeypotTripped(value: any): boolean {
  return String(value ?? '').trim().length > 0;
}

// A human cannot read a form and type a lead in under this long.
export function tooFast(elapsedMs: any, minMs = 1200): boolean {
  const ms = Number(elapsedMs);
  return !Number.isFinite(ms) || ms < minMs;
}

// Cheap shape check: link-stuffed, char-spammed, SHOUTED or mostly non-letters.
export function looksAutomated(text: string): boolean {
  const value = String(text ?? '');
  if (!value.trim()) return false;
  const letters = (value.match(/[A-Za-z]/g) || []).length;
  const links = (value.match(/https?:\/\//g) || []).length;
  const repeated = /(.)\1{6,}/.test(value);
  const shouted = value.length > 24 && letters > 12 && value === value.toUpperCase();
  const letterPoor = value.length > 20 && letters / value.length < 0.35;
  return links > 2 || repeated || shouted || letterPoor;
}

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(String(input ?? ''));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Visitor identity for abuse analysis only — never the raw IP.
export async function hashVisitor(ip: string, appScope: string): Promise<string> {
  const trimmed = String(ip || '').split(',')[0].trim().slice(0, 60);
  if (!trimmed) return '';
  const hex = await sha256Hex(`${appScope || 'baddie'}:ip:${trimmed}`);
  return hex.slice(0, 32);
}

export function clientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for') || req.headers.get('cf-connecting-ip') || '';
  return String(forwarded || '').split(',')[0].trim();
}