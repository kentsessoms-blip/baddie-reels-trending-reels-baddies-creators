// Shared discovery / creator-showcase rules for BaddieLink.
// One module on purpose: getShowcaseCreators, getTrendingCreators,
// updateShowcaseSettings, adminShowcaseControl and connectAudienceProvider all
// read eligibility, geography, projection and ranking from here, so the rules
// exist in exactly one place and can never drift between surfaces.

export const ORGANIZATION_ID = 'baddietap';
export const AUDIENCE_FRESH_DAYS = 30;
export const CANDIDATE_POOL = 120;
export const MAX_CATEGORIES = 3;

export const SHOWCASE_CATEGORIES = ['creator', 'model', 'entrepreneur', 'artist', 'influencer', 'business_owner', 'other'];

export const SHOWCASE_STATUS = {
  DRAFT: 'draft',
  PENDING: 'pending_review',
  APPROVED: 'approved',
  HIDDEN: 'hidden',
  SUSPENDED: 'suspended',
};

export const REGION_KEYS = ['usa', 'africa', 'europe', 'asia', 'latin_america', 'caribbean', 'oceania'];

export const REGION_LABELS: Record<string, string> = {
  usa: 'USA',
  africa: 'Africa',
  europe: 'Europe',
  asia: 'Asia',
  latin_america: 'Latin America',
  caribbean: 'Caribbean',
  oceania: 'Australia & Oceania',
};

const COUNTRY_NAMES: Record<string, string> = {
  US: 'United States', CA: 'Canada', MX: 'Mexico',
  NG: 'Nigeria', GH: 'Ghana', KE: 'Kenya', ZA: 'South Africa', EG: 'Egypt', MA: 'Morocco',
  TZ: 'Tanzania', UG: 'Uganda', RW: 'Rwanda', SN: 'Senegal', CI: "Côte d'Ivoire", CM: 'Cameroon',
  ET: 'Ethiopia', ZM: 'Zambia', ZW: 'Zimbabwe', BW: 'Botswana', NA: 'Namibia', AO: 'Angola',
  MZ: 'Mozambique', TN: 'Tunisia', DZ: 'Algeria', SL: 'Sierra Leone', LR: 'Liberia', GM: 'Gambia',
  BJ: 'Benin', TG: 'Togo', GA: 'Gabon', MW: 'Malawi', MU: 'Mauritius', SC: 'Seychelles', CV: 'Cabo Verde',
  GB: 'United Kingdom', IE: 'Ireland', FR: 'France', DE: 'Germany', ES: 'Spain', IT: 'Italy',
  PT: 'Portugal', NL: 'Netherlands', BE: 'Belgium', LU: 'Luxembourg', CH: 'Switzerland', AT: 'Austria',
  SE: 'Sweden', NO: 'Norway', DK: 'Denmark', FI: 'Finland', IS: 'Iceland', PL: 'Poland', CZ: 'Czechia',
  SK: 'Slovakia', HU: 'Hungary', RO: 'Romania', BG: 'Bulgaria', GR: 'Greece', HR: 'Croatia',
  SI: 'Slovenia', RS: 'Serbia', BA: 'Bosnia and Herzegovina', ME: 'Montenegro', MK: 'North Macedonia',
  AL: 'Albania', EE: 'Estonia', LV: 'Latvia', LT: 'Lithuania', UA: 'Ukraine', MD: 'Moldova',
  MT: 'Malta', CY: 'Cyprus', TR: 'Türkiye',
  IN: 'India', PK: 'Pakistan', BD: 'Bangladesh', LK: 'Sri Lanka', NP: 'Nepal', MV: 'Maldives',
  CN: 'China', JP: 'Japan', KR: 'South Korea', TW: 'Taiwan', HK: 'Hong Kong', TH: 'Thailand',
  VN: 'Vietnam', PH: 'Philippines', ID: 'Indonesia', MY: 'Malaysia', SG: 'Singapore', BN: 'Brunei',
  KH: 'Cambodia', LA: 'Laos', MM: 'Myanmar', MN: 'Mongolia', KZ: 'Kazakhstan', UZ: 'Uzbekistan',
  KG: 'Kyrgyzstan', TJ: 'Tajikistan', TM: 'Turkmenistan', AE: 'United Arab Emirates',
  SA: 'Saudi Arabia', QA: 'Qatar', KW: 'Kuwait', BH: 'Bahrain', OM: 'Oman', JO: 'Jordan',
  LB: 'Lebanon', IL: 'Israel', IQ: 'Iraq', IR: 'Iran', GE: 'Georgia', AM: 'Armenia', AZ: 'Azerbaijan',
  GT: 'Guatemala', BZ: 'Belize', HN: 'Honduras', SV: 'El Salvador', NI: 'Nicaragua', CR: 'Costa Rica',
  PA: 'Panama', CO: 'Colombia', VE: 'Venezuela', EC: 'Ecuador', PE: 'Peru', BO: 'Bolivia',
  BR: 'Brazil', PY: 'Paraguay', UY: 'Uruguay', AR: 'Argentina', CL: 'Chile', DO: 'Dominican Republic',
  CU: 'Cuba', PR: 'Puerto Rico',
  JM: 'Jamaica', TT: 'Trinidad and Tobago', BB: 'Barbados', BS: 'Bahamas', HT: 'Haiti', GD: 'Grenada',
  LC: 'Saint Lucia', AG: 'Antigua and Barbuda', KN: 'Saint Kitts and Nevis',
  VC: 'Saint Vincent and the Grenadines', DM: 'Dominica',
  AU: 'Australia', NZ: 'New Zealand', FJ: 'Fiji', PG: 'Papua New Guinea', WS: 'Samoa', TO: 'Tonga',
  VU: 'Vanuatu', SB: 'Solomon Islands',
};

// A country is listed in EVERY region it genuinely belongs to, so the overlaps
// are explicit rather than accidental: TR is Europe and Asia, and the
// Spanish-speaking Caribbean (DO, CU, PR) is both Caribbean and Latin America.
const REGION_COUNTRIES: Record<string, string[]> = {
  usa: ['US'],
  africa: ['NG', 'GH', 'KE', 'ZA', 'EG', 'MA', 'TZ', 'UG', 'RW', 'SN', 'CI', 'CM', 'ET', 'ZM', 'ZW', 'BW', 'NA', 'AO', 'MZ', 'TN', 'DZ', 'SL', 'LR', 'GM', 'BJ', 'TG', 'GA', 'MW', 'MU', 'SC', 'CV'],
  europe: ['GB', 'IE', 'FR', 'DE', 'ES', 'IT', 'PT', 'NL', 'BE', 'LU', 'CH', 'AT', 'SE', 'NO', 'DK', 'FI', 'IS', 'PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'GR', 'HR', 'SI', 'RS', 'BA', 'ME', 'MK', 'AL', 'EE', 'LV', 'LT', 'UA', 'MD', 'MT', 'CY', 'TR'],
  asia: ['IN', 'PK', 'BD', 'LK', 'NP', 'MV', 'CN', 'JP', 'KR', 'TW', 'HK', 'TH', 'VN', 'PH', 'ID', 'MY', 'SG', 'BN', 'KH', 'LA', 'MM', 'MN', 'KZ', 'UZ', 'KG', 'TJ', 'TM', 'AE', 'SA', 'QA', 'KW', 'BH', 'OM', 'JO', 'LB', 'IL', 'IQ', 'IR', 'GE', 'AM', 'AZ', 'TR'],
  latin_america: ['MX', 'GT', 'BZ', 'HN', 'SV', 'NI', 'CR', 'PA', 'CO', 'VE', 'EC', 'PE', 'BO', 'BR', 'PY', 'UY', 'AR', 'CL', 'DO', 'CU', 'PR'],
  caribbean: ['JM', 'TT', 'BB', 'BS', 'HT', 'DO', 'CU', 'PR', 'GD', 'LC', 'AG', 'KN', 'VC', 'DM'],
  oceania: ['AU', 'NZ', 'FJ', 'PG', 'WS', 'TO', 'VU', 'SB'],
};

const REGIONS_FOR_COUNTRY: Record<string, string[]> = (() => {
  const map: Record<string, string[]> = {};
  for (const key of REGION_KEYS) {
    for (const code of REGION_COUNTRIES[key] || []) {
      if (!map[code]) map[code] = [];
      if (!map[code].includes(key)) map[code].push(key);
    }
  }
  return map;
})();

// The SDK returns either a bare array or a page object depending on the call
// shape used, so every read goes through this normaliser.
export function asArray(result: any): any[] {
  if (Array.isArray(result)) return result;
  if (result && Array.isArray(result.items)) return result.items;
  return [];
}

export function normalizeCountryCode(input: any): string | null {
  if (input === null || input === undefined) return null;
  const raw = String(input).trim();
  if (!raw) return null;
  const upper = raw.toUpperCase();
  if (COUNTRY_NAMES[upper]) return upper;
  const lowered = raw.toLowerCase();
  const found = Object.keys(COUNTRY_NAMES).find((code) => COUNTRY_NAMES[code].toLowerCase() === lowered);
  return found || null;
}

export function normalizeRegion(input: any): string | null {
  if (!input) return null;
  const raw = String(input).trim().toLowerCase();
  return REGION_KEYS.includes(raw) ? raw : null;
}

export function regionsForCountry(code: any): string[] {
  const key = String(code || '').toUpperCase();
  return REGIONS_FOR_COUNTRY[key] ? [...REGIONS_FOR_COUNTRY[key]] : [];
}

export function countryNameFor(code: any): string | null {
  return COUNTRY_NAMES[String(code || '').toUpperCase()] || null;
}

export function countryLabel(code: any): string {
  return COUNTRY_NAMES[String(code || '').toUpperCase()] || '';
}

export function flagFor(code: any): string {
  const value = String(code || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(value)) return '';
  return String.fromCodePoint(...[...value].map((ch) => 127397 + ch.charCodeAt(0)));
}

export function clampLimit(value: any, fallback = 12, max = 24): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.min(Math.floor(n), max);
}

export function normalizeCity(input: any): { city: string; cityKey: string } {
  const raw = input === null || input === undefined ? '' : String(input).replace(/\s+/g, ' ').trim().slice(0, 80);
  return { city: raw, cityKey: raw.toLowerCase() };
}

export function normalizeRegionText(input: any): { adminRegion: string; adminRegionKey: string } {
  const raw = input === null || input === undefined ? '' : String(input).replace(/\s+/g, ' ').trim().slice(0, 80);
  return { adminRegion: raw, adminRegionKey: raw.toLowerCase() };
}

export const DEFAULT_SHOWCASE_CONFIG = {
  config_key: 'showcase',
  showcase_enabled: true,
  trending_enabled: true,
  audience_metrics_enabled: true,
  college_collections_enabled: false,
  competition_state: 'closed',
  voting_open: false,
  public_leaderboard_enabled: false,
  competition_key: 'baddest_baddie',
  competition_starts_at: null,
  competition_ends_at: null,
  competition_terms_url: '',
  baddestbaddie_url: 'https://baddestbaddie.com',
  competition_entry_enabled: false,
  min_trending_signals: 5,
  trending_window_days: 7,
};

export async function loadShowcaseConfig(base44: any): Promise<any> {
  try {
    const rows = asArray(await base44.asServiceRole.entities.ShowcaseConfig.filter({ config_key: 'showcase' }, '-updated_date', 1));
    return { ...DEFAULT_SHOWCASE_CONFIG, ...(rows[0] || {}) };
  } catch {
    return { ...DEFAULT_SHOWCASE_CONFIG };
  }
}

export function publicCompetitionState(config: any) {
  return {
    competition_state: config?.competition_state || 'closed',
    voting_open: config?.voting_open === true && config?.competition_state === 'open',
    competition_key: config?.competition_key || null,
    competition_starts_at: config?.competition_starts_at || null,
    competition_ends_at: config?.competition_ends_at || null,
    competition_terms_url: config?.competition_terms_url || '',
    competition_entry_enabled: config?.competition_entry_enabled === true,
    baddestbaddie_url: config?.competition_entry_enabled === true ? (config?.baddestbaddie_url || '') : '',
    public_leaderboard_enabled: config?.public_leaderboard_enabled === true,
  };
}

export function isFresh(iso: any, days = AUDIENCE_FRESH_DAYS): boolean {
  if (!iso) return false;
  const at = new Date(iso).getTime();
  if (!Number.isFinite(at)) return false;
  return Date.now() - at <= days * 86400000;
}

// Eligibility is decided from the member record AND the live profile: an
// approved, opted-in showcase card still disappears if the profile itself is no
// longer public, or is an age-restricted profile.
export function isShowcaseEligible(showcase: any, profile: any) {
  if (!showcase) return { eligible: false, reason: 'missing_record' };
  if (showcase.discovery_opt_in !== true) return { eligible: false, reason: 'not_opted_in' };
  if (showcase.showcase_status !== SHOWCASE_STATUS.APPROVED) return { eligible: false, reason: 'not_approved' };
  if (!profile) return { eligible: false, reason: 'missing_profile' };
  if (!profile.username || !profile.photo_url) return { eligible: false, reason: 'incomplete_profile' };
  const visibility = profile.visibility || (profile.is_private === true ? 'private' : 'public');
  if (visibility !== 'public') return { eligible: false, reason: 'profile_not_public' };
  if (profile.is_age_restricted === true || profile.adults_only === true) return { eligible: false, reason: 'age_restricted_profile' };
  return { eligible: true, reason: null };
}

// The sanitized public projection. Only the fields an opted-in member is told
// about ever leave the server: photo, name, handle, approved city/country,
// categories, an authorized audience metric and (only in an open, authorized
// competition) Baddie Votes. No email, phone, bio, gallery or raw analytics.
export function buildPublicCard({ showcase, profile, audience, votes }: any) {
  const cityVisible = showcase?.city_visible !== false;
  return {
    id: showcase.id,
    username: showcase.username || profile?.username || '',
    display_name: showcase.display_name || profile?.display_name || '',
    photo_url: profile?.photo_url || showcase.photo_url || '',
    verified: showcase.verified === true,
    city: cityVisible ? (showcase.city || null) : null,
    country: showcase.country || null,
    country_code: showcase.country_code || null,
    country_flag: flagFor(showcase.country_code),
    region_keys: Array.isArray(showcase.region_keys) ? showcase.region_keys : [],
    categories: Array.isArray(showcase.categories) ? showcase.categories : [],
    audience: audience || null,
    votes: votes || null,
    profile_url: showcase.username ? `/${showcase.username}` : null,
  };
}

export function showcaseChecklist(profile: any, settings: any, activeRestriction: boolean) {
  const hasBio = !!(profile?.bio && String(profile.bio).trim().length);
  return [
    { key: 'photo', label: 'Profile photo added', met: !!profile?.photo_url },
    { key: 'username', label: 'Username claimed', met: !!profile?.username },
    { key: 'display_name', label: 'Display name set', met: !!profile?.display_name },
    { key: 'profile', label: 'Profile completed', met: hasBio },
    { key: 'country', label: 'Country selected', met: !!settings?.country_code },
    { key: 'city', label: 'City or region added (you can hide the city)', met: !!(settings?.city || settings?.admin_region) },
    { key: 'categories', label: 'At least one category picked', met: Array.isArray(settings?.categories) && settings.categories.length > 0 },
    { key: 'standing', label: 'Account in good standing', met: !activeRestriction },
    { key: 'discovery', label: 'Discovery enabled', met: settings?.discovery_opt_in === true },
  ];
}

export function showcaseStateLabel(settings: any) {
  if (!settings) return 'Not set up yet';
  if (settings.discovery_opt_in !== true) return settings.withdrawn_at ? 'Withdrawn from discovery' : 'Not opted in';
  if (settings.showcase_status === SHOWCASE_STATUS.SUSPENDED) return 'Suspended by BaddieLink';
  if (settings.showcase_status === SHOWCASE_STATUS.HIDDEN) return 'Hidden';
  if (settings.showcase_status === SHOWCASE_STATUS.APPROVED) return 'Live in discovery';
  return 'Waiting for review';
}

// Bounded, documented recency ranking. Weights are deliberately small integers
// so the ordering is explainable: a follow is worth more than a view, a vote
// more than a follow. Only signals the app actually records are used.
export const TRENDING_SCORE = { visits: 1, follows: 3, clicks: 0.5, votes: 5 };
export const TRENDING_SNAPSHOT_MAX_HOURS = 3;

export function trendingReasons(row: any): string[] {
  const reasons: string[] = [];
  if (Number(row?.votes) > 0) reasons.push(`${row.votes} Baddie Vote${Number(row.votes) === 1 ? '' : 's'} this week`);
  if (Number(row?.follows) >= 3) reasons.push('Fast-growing following');
  if (Number(row?.visits) >= 10) reasons.push('Most profile views');
  if (Number(row?.clicks) >= 5) reasons.push('Most link taps');
  if (!reasons.length) reasons.push('Recent activity');
  return reasons.slice(0, 2);
}