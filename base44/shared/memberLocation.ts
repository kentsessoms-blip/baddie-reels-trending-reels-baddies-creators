const ISO_CODES = new Set('AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' '));
export const STATE_NAMES = {
  US: Object.fromEntries('AL:Alabama|AK:Alaska|AZ:Arizona|AR:Arkansas|CA:California|CO:Colorado|CT:Connecticut|DE:Delaware|DC:District of Columbia|FL:Florida|GA:Georgia|HI:Hawaii|ID:Idaho|IL:Illinois|IN:Indiana|IA:Iowa|KS:Kansas|KY:Kentucky|LA:Louisiana|ME:Maine|MD:Maryland|MA:Massachusetts|MI:Michigan|MN:Minnesota|MS:Mississippi|MO:Missouri|MT:Montana|NE:Nebraska|NV:Nevada|NH:New Hampshire|NJ:New Jersey|NM:New Mexico|NY:New York|NC:North Carolina|ND:North Dakota|OH:Ohio|OK:Oklahoma|OR:Oregon|PA:Pennsylvania|RI:Rhode Island|SC:South Carolina|SD:South Dakota|TN:Tennessee|TX:Texas|UT:Utah|VT:Vermont|VA:Virginia|WA:Washington|WV:West Virginia|WI:Wisconsin|WY:Wyoming|AS:American Samoa|GU:Guam|MP:Northern Mariana Islands|PR:Puerto Rico|VI:U.S. Virgin Islands'.split('|').map(v => v.split(':'))),
  CA: Object.fromEntries('AB:Alberta|BC:British Columbia|MB:Manitoba|NB:New Brunswick|NL:Newfoundland and Labrador|NT:Northwest Territories|NS:Nova Scotia|NU:Nunavut|ON:Ontario|PE:Prince Edward Island|QC:Quebec|SK:Saskatchewan|YT:Yukon'.split('|').map(v => v.split(':'))),
};
const text = v => String(v || '').replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
export function normalizeMemberLocation(raw = {}, strict = true) {
  const country_code = text(raw.country_code).toUpperCase();
  if (country_code && !ISO_CODES.has(country_code)) throw new Error('Choose a valid country.');
  const region = country_code ? text(raw.state_code ?? raw.admin_region) : '';
  const states = STATE_NAMES[country_code];
  const state_code = states && region ? Object.keys(states).find(code => code === region.toUpperCase() || states[code].toLowerCase() === region.toLowerCase()) || '' : region;
  if (strict && states && region && !state_code) throw new Error('Choose a valid state or province.');
  const city = country_code ? text(raw.city) : '';
  const location_visibility = ['private', 'country', 'city'].includes(raw.location_visibility) ? raw.location_visibility : 'private';
  return { country_code, state_code, city, city_key: city.toLowerCase(), location_visibility };
}
export function locationTags(profile) {
  const loc = normalizeMemberLocation(profile || {}, false);
  return { country_code: loc.country_code, state_code: loc.state_code, city: loc.city, city_key: loc.city_key };
}
export function publicMemberLocation(profile) {
  const loc = normalizeMemberLocation(profile || {}, false);
  const country = loc.country_code ? new Intl.DisplayNames(['en'], { type: 'region' }).of(loc.country_code) : '';
  if (!country || loc.location_visibility === 'private') return { country_code: '', state_code: '', city: '', location: '' };
  const precise = loc.location_visibility === 'city';
  return { country_code: loc.country_code, state_code: precise ? loc.state_code : '', city: precise ? loc.city : '', location: [precise && loc.city, precise && loc.state_code, country].filter(Boolean).join(', ') };
}
export function locationQuery(raw = {}) {
  const loc = normalizeMemberLocation(raw);
  return { ...(loc.country_code ? { country_code: loc.country_code } : {}), ...(loc.state_code ? { state_code: loc.state_code } : {}), ...(loc.city_key ? { city_key: loc.city_key } : {}) };
}
export async function syncMemberLocation(base44, userId, profile, raw) {
  const loc = normalizeMemberLocation(raw);
  await base44.asServiceRole.entities.User.update(userId, loc);
  if (!profile) return loc;
  await base44.asServiceRole.entities.BaddieProfile.update(profile.id, loc);
  const tags = locationTags(loc);
  const changed = { $or: Object.entries(tags).map(([key, value]) => ({ [key]: { $ne: value } })) };
  for (const [entity, query] of [['BaddieLink', { profile_id: profile.id, category: 'reel' }], ['ModerationReport', { profile_id: profile.id }]]) {
    let result;
    do { result = await base44.asServiceRole.entities[entity].updateMany({ $and: [query, changed] }, { $set: tags }); } while (result.has_more);
  }
  return loc;
}