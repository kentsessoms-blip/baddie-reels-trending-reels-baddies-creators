// Baddest Baddie competition — shared server-side logic.
// Imported by backend functions. Never imported from the client bundle.

export const ORGANIZATION_ID = "baddietap";
export const COMPETITION_KEY = "baddest_baddie";

// North Carolina pilot cities. Architecture extends to other states + national.
export const NC_CITIES = [
  { city_key: "charlotte", city_name: "Charlotte", state_code: "NC", state_name: "North Carolina" },
  { city_key: "raleigh", city_name: "Raleigh", state_code: "NC", state_name: "North Carolina" },
  { city_key: "durham", city_name: "Durham", state_code: "NC", state_name: "North Carolina" },
  { city_key: "fayetteville", city_name: "Fayetteville", state_code: "NC", state_name: "North Carolina" },
  { city_key: "greenville", city_name: "Greenville", state_code: "NC", state_name: "North Carolina" },
  { city_key: "wilmington", city_name: "Wilmington", state_code: "NC", state_name: "North Carolina" },
];

export const STATES = [
  { state_code: "NC", state_name: "North Carolina", cities: NC_CITIES },
];

export const DEFAULT_SCORING_WEIGHTS = { public_vote: 0.5, judge: 0.5 };
export const DEFAULT_JUDGING_CRITERIA = [
  { key: "style", label: "Style", weight: 0.34, max: 100 },
  { key: "creativity", label: "Profile creativity", weight: 0.33, max: 100 },
  { key: "personality", label: "Personality / content", weight: 0.33, max: 100 },
];
export const DEFAULT_TIE_BREAKER = ["combined_score", "public_vote_count", "judge_score_total"];

export const DEFAULT_CITY_ADVANCEMENT_RULE =
  "DRAFT for Kent's approval: top N entries per city (by combined_score) advance to the North Carolina state final. N = round.advancement_count. Ties broken by tie_breaker order. Disqualified entries do not advance. Advancement is applied by an admin after voting + judging close; never automatic.";

export function dedupeKey(org: string, roundId: string, voterId: string): string {
  return `${org}:${roundId}:${voterId}`;
}

function inWindow(nowIso: string | undefined, start?: string, end?: string): boolean {
  if (!start && !end) return true;
  const now = Date.parse(nowIso || new Date().toISOString());
  if (Number.isNaN(now)) return false;
  if (start && now < Date.parse(start)) return false;
  if (end && now > Date.parse(end)) return false;
  return true;
}

export interface RoundLike {
  status?: string;
  public_vote_enabled?: boolean;
  judge_scoring_enabled?: boolean;
  launch_authorized?: boolean;
  entry_starts_at?: string;
  entry_ends_at?: string;
  voting_starts_at?: string;
  voting_ends_at?: string;
  judging_starts_at?: string;
  judging_ends_at?: string;
}

export interface ConfigLike {
  competition_enabled?: boolean;
  launch_authorized?: boolean;
}

// Launch safety: every gate requires config.competition_enabled AND config.launch_authorized
// AND the round's own launch_authorized. Draft rounds (launch_authorized=false) never open.
export function canSubmitEntry(round: RoundLike, config: ConfigLike, nowIso?: string): boolean {
  if (!config.competition_enabled || !config.launch_authorized) return false;
  if (!round.launch_authorized) return false;
  if (round.status !== "entry_open") return false;
  return inWindow(nowIso, round.entry_starts_at, round.entry_ends_at);
}

export function canVote(round: RoundLike, config: ConfigLike, nowIso?: string): boolean {
  if (!config.competition_enabled || !config.launch_authorized) return false;
  if (!round.launch_authorized) return false;
  if (!round.public_vote_enabled) return false;
  if (round.status !== "voting_open") return false;
  return inWindow(nowIso, round.voting_starts_at, round.voting_ends_at);
}

export function canJudge(round: RoundLike, config: ConfigLike, nowIso?: string): boolean {
  if (!config.competition_enabled || !config.launch_authorized) return false;
  if (!round.launch_authorized) return false;
  if (!round.judge_scoring_enabled) return false;
  if (round.status !== "judging") return false;
  return inWindow(nowIso, round.judging_starts_at, round.judging_ends_at);
}

export function parseJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try { return JSON.parse(raw) as T; } catch { return fallback; }
}

// Normalize a value to a 0-100 scale so public votes and judge scores are comparable.
export function normalizeTo100(value: number, max: number): number {
  if (!max || max <= 0) return 0;
  const v = (value / max) * 100;
  if (v < 0) return 0;
  if (v > 100) return 100;
  return Math.round(v);
}

export function computeCombinedScore(publicVoteNorm: number, judgeNorm: number, weights: { public_vote?: number; judge?: number }): number {
  const pw = weights.public_vote ?? 0.5;
  const jw = weights.judge ?? 0.5;
  return Math.round(publicVoteNorm * pw + judgeNorm * jw);
}

// Project only consented, non-private fields for public consumption.
export function projectPublicEntry(entry: any): any {
  const consented: string[] = Array.isArray(entry.consented_fields) ? entry.consented_fields : [];
  const out: any = { id: entry.id, round_id: entry.round_id };
  if (consented.includes("display_name")) out.display_name = entry.display_name;
  if (consented.includes("username")) out.username = entry.username;
  if (consented.includes("photo_url")) out.photo_url = entry.photo_url;
  if (consented.includes("city")) { out.city_name = entry.city_name; out.city_key = entry.city_key; }
  if (consented.includes("state")) { out.state_name = entry.state_name; out.state_code = entry.state_code; }
  if (consented.includes("contest_bio")) out.contest_bio = entry.contest_bio;
  out.public_vote_count = entry.public_vote_count || 0;
  out.combined_score = entry.combined_score || 0;
  out.rank_position = entry.rank_position;
  out.advanced = !!entry.advanced;
  return out;
}

export async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function generate6DigitCode(): string {
  const n = Math.floor(100000 + Math.random() * 900000);
  return String(n);
}

// Normalize a US phone to digits (no SMS sent here).
export function normalizePhone(phone: string): string {
  return String(phone || "").replace(/[^0-9]/g, "");
}

// Best-effort audit log. Never throws; never blocks the calling operation.
export async function audit(
  base44: any,
  action: string,
  outcome: string,
  detail: string,
  opts: { actor_user_id?: string; actor_role?: string; target_type?: string; target_id?: string } = {}
): Promise<void> {
  try {
    await base44.asServiceRole.entities.CompetitionAuditEvent.create({
      organization_id: ORGANIZATION_ID,
      actor_user_id: opts.actor_user_id,
      actor_role: opts.actor_role || "system",
      action,
      outcome,
      detail: String(detail || "").slice(0, 600),
      target_type: opts.target_type,
      target_id: opts.target_id,
    });
  } catch { /* audit must never break the calling operation */ }
}

export function publicRoundProjection(round: any): any {
  return {
    id: round.id,
    round_key: round.round_key,
    round_type: round.round_type,
    title: round.title,
    state_code: round.state_code,
    state_name: round.state_name,
    city_key: round.city_key,
    city_name: round.city_name,
    status: round.status,
    entry_starts_at: round.entry_starts_at,
    entry_ends_at: round.entry_ends_at,
    voting_starts_at: round.voting_starts_at,
    voting_ends_at: round.voting_ends_at,
    public_vote_enabled: !!round.public_vote_enabled,
    launch_authorized: !!round.launch_authorized,
  };
}