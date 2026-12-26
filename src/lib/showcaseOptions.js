// Client-side mirror of the discovery geography options. The server
// (base44/shared/showcase.ts) remains the authority: it re-normalises and
// validates every value, so this list only drives the pickers.

const COUNTRY_RAW = [
  'US:United States', 'CA:Canada', 'MX:Mexico',
  'NG:Nigeria', 'GH:Ghana', 'KE:Kenya', 'ZA:South Africa', 'EG:Egypt', 'MA:Morocco',
  'TZ:Tanzania', 'UG:Uganda', 'RW:Rwanda', 'SN:Senegal', "CI:Côte d'Ivoire", 'CM:Cameroon',
  'ET:Ethiopia', 'ZM:Zambia', 'ZW:Zimbabwe', 'BW:Botswana', 'NA:Namibia', 'AO:Angola',
  'MZ:Mozambique', 'TN:Tunisia', 'DZ:Algeria', 'SL:Sierra Leone', 'LR:Liberia', 'GM:Gambia',
  'BJ:Benin', 'TG:Togo', 'GA:Gabon', 'MW:Malawi', 'MU:Mauritius', 'SC:Seychelles', 'CV:Cabo Verde',
  'GB:United Kingdom', 'IE:Ireland', 'FR:France', 'DE:Germany', 'ES:Spain', 'IT:Italy',
  'PT:Portugal', 'NL:Netherlands', 'BE:Belgium', 'LU:Luxembourg', 'CH:Switzerland', 'AT:Austria',
  'SE:Sweden', 'NO:Norway', 'DK:Denmark', 'FI:Finland', 'IS:Iceland', 'PL:Poland', 'CZ:Czechia',
  'SK:Slovakia', 'HU:Hungary', 'RO:Romania', 'BG:Bulgaria', 'GR:Greece', 'HR:Croatia',
  'SI:Slovenia', 'RS:Serbia', 'BA:Bosnia and Herzegovina', 'ME:Montenegro', 'MK:North Macedonia',
  'AL:Albania', 'EE:Estonia', 'LV:Latvia', 'LT:Lithuania', 'UA:Ukraine', 'MD:Moldova',
  'MT:Malta', 'CY:Cyprus', 'TR:Türkiye',
  'IN:India', 'PK:Pakistan', 'BD:Bangladesh', 'LK:Sri Lanka', 'NP:Nepal', 'MV:Maldives',
  'CN:China', 'JP:Japan', 'KR:South Korea', 'TW:Taiwan', 'HK:Hong Kong', 'TH:Thailand',
  'VN:Vietnam', 'PH:Philippines', 'ID:Indonesia', 'MY:Malaysia', 'SG:Singapore', 'BN:Brunei',
  'KH:Cambodia', 'LA:Laos', 'MM:Myanmar', 'MN:Mongolia', 'KZ:Kazakhstan', 'UZ:Uzbekistan',
  'KG:Kyrgyzstan', 'TJ:Tajikistan', 'TM:Turkmenistan', 'AE:United Arab Emirates',
  'SA:Saudi Arabia', 'QA:Qatar', 'KW:Kuwait', 'BH:Bahrain', 'OM:Oman', 'JO:Jordan',
  'LB:Lebanon', 'IL:Israel', 'IQ:Iraq', 'IR:Iran', 'GE:Georgia', 'AM:Armenia', 'AZ:Azerbaijan',
  'GT:Guatemala', 'BZ:Belize', 'HN:Honduras', 'SV:El Salvador', 'NI:Nicaragua', 'CR:Costa Rica',
  'PA:Panama', 'CO:Colombia', 'VE:Venezuela', 'EC:Ecuador', 'PE:Peru', 'BO:Bolivia',
  'BR:Brazil', 'PY:Paraguay', 'UY:Uruguay', 'AR:Argentina', 'CL:Chile', 'DO:Dominican Republic',
  'CU:Cuba', 'PR:Puerto Rico',
  'JM:Jamaica', 'TT:Trinidad and Tobago', 'BB:Barbados', 'BS:Bahamas', 'HT:Haiti', 'GD:Grenada',
  'LC:Saint Lucia', 'AG:Antigua and Barbuda', 'KN:Saint Kitts and Nevis',
  'VC:Saint Vincent and the Grenadines', 'DM:Dominica',
  'AU:Australia', 'NZ:New Zealand', 'FJ:Fiji', 'PG:Papua New Guinea', 'WS:Samoa', 'TO:Tonga',
  'VU:Vanuatu', 'SB:Solomon Islands',
].join('|');

const REGION_RAW = 'usa:US|africa:NG,GH,KE,ZA,EG,MA,TZ,UG,RW,SN,CI,CM,ET,ZM,ZW,BW,NA,AO,MZ,TN,DZ,SL,LR,GM,BJ,TG,GA,MW,MU,SC,CV|europe:GB,IE,FR,DE,ES,IT,PT,NL,BE,LU,CH,AT,SE,NO,DK,FI,IS,PL,CZ,SK,HU,RO,BG,GR,HR,SI,RS,BA,ME,MK,AL,EE,LV,LT,UA,MD,MT,CY,TR|asia:IN,PK,BD,LK,NP,MV,CN,JP,KR,TW,HK,TH,VN,PH,ID,MY,SG,BN,KH,LA,MM,MN,KZ,UZ,KG,TJ,TM,AE,SA,QA,KW,BH,OM,JO,LB,IL,IQ,IR,GE,AM,AZ,TR|latin_america:MX,GT,BZ,HN,SV,NI,CR,PA,CO,VE,EC,PE,BO,BR,PY,UY,AR,CL,DO,CU,PR|caribbean:JM,TT,BB,BS,HT,DO,CU,PR,GD,LC,AG,KN,VC,DM|oceania:AU,NZ,FJ,PG,WS,TO,VU,SB';

export const REGION_OPTIONS = REGION_RAW.split('|').map((chunk) => {
  const [key, codes] = chunk.split(':');
  return { key, codes: codes.split(',') };
});

export const REGION_LABELS = {
  usa: 'USA',
  africa: 'Africa',
  europe: 'Europe',
  asia: 'Asia',
  latin_america: 'Latin America',
  caribbean: 'Caribbean',
  oceania: 'Australia & Oceania',
};

export const COUNTRY_OPTIONS = COUNTRY_RAW.split('|')
  .map((pair) => {
    const index = pair.indexOf(':');
    const code = pair.slice(0, index);
    const name = pair.slice(index + 1);
    const region = REGION_OPTIONS.find((r) => r.codes.includes(code));
    return { code, name, region: region ? region.key : '' };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

export const SHOWCASE_CATEGORIES = ['creator', 'model', 'entrepreneur', 'artist', 'influencer', 'business_owner', 'other', 'lifestyle', 'fitness', 'fashion_beauty', 'gaming', 'travel', 'music', 'nightlife', 'automotive', 'podcast', 'tech', 'sports', 'food', 'education', 'photography', 'comedian', 'streamer'];

export const SHOWCASE_CATEGORY_LABELS = {
  creator: 'Creator',
  model: 'Model',
  entrepreneur: 'Entrepreneur',
  artist: 'Artist',
  influencer: 'Influencer',
  business_owner: 'Business Owner',
  other: 'Other',
  lifestyle: 'Lifestyle',
  fitness: 'Fitness',
  fashion_beauty: 'Fashion & Beauty',
  gaming: 'Gaming',
  travel: 'Travel',
  music: 'Music',
  nightlife: 'Nightlife',
  automotive: 'Automotive',
  podcast: 'Podcasts',
  tech: 'Technology',
  sports: 'Sports',
  food: 'Food',
  education: 'Education',
  photography: 'Photography',
  comedian: 'Comedy',
  streamer: 'Live Streaming',
};

export function countryCodeForName(name) {
  if (!name) return null;
  const wanted = String(name).trim().toLowerCase();
  const match = COUNTRY_OPTIONS.find((option) => option.name.toLowerCase() === wanted);
  return match ? match.code : null;
}

export function countryOptionFor(code) {
  if (!code) return null;
  return COUNTRY_OPTIONS.find((option) => option.code === String(code).toUpperCase()) || null;
}

export function flagFor(code) {
  const value = String(code || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(value)) return '';
  return String.fromCodePoint(...[...value].map((ch) => 127397 + ch.charCodeAt(0)));
}

export function formatCount(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (n >= 1000000) return `${(n / 1000000).toFixed(n >= 10000000 ? 0 : 1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K`;
  return String(n);
}

const PROVIDER_LABELS = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  x: 'X',
  twitch: 'Twitch',
  facebook: 'Facebook',
  other: 'Other',
};

export function providerLabel(provider) {
  return PROVIDER_LABELS[provider] || 'Network';
}

export function audienceLine(audience) {
  if (!audience) return null;
  const value = formatCount(audience.value);
  if (!value) return null;
  if (audience.mode === 'combined') {
    const providers = (audience.providers || []).map(providerLabel).join(' + ');
    return `${value} combined reach · ${providers}`;
  }
  const provider = audience.provider ? providerLabel(audience.provider) : '';
  const label = audience.label === 'subscribers' ? 'subscribers' : 'followers';
  return `${value} ${label}${provider ? ` · ${provider}` : ''}`;
}

export function formatVotes(total) {
  const n = Number(total);
  if (!Number.isFinite(n)) return null;
  return `${n.toLocaleString('en-US')} Baddie Vote${n === 1 ? '' : 's'}`;
}

export function freshnessLabel(iso) {
  if (!iso) return null;
  const at = new Date(iso).getTime();
  if (!Number.isFinite(at)) return null;
  const days = Math.floor((Date.now() - at) / 86400000);
  if (days <= 0) return 'Updated today';
  if (days === 1) return 'Updated yesterday';
  if (days < 30) return `Updated ${days} days ago`;
  return 'Update overdue';
}