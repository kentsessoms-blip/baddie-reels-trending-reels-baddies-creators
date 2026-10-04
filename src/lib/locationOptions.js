// Member-facing location options: the picker's data access, the three-way
// visibility choice and the plain-language summary of what is public.
//
// Client mirror only. The server (base44/shared/showcase.ts) re-normalises and
// re-validates every value and is the authority on who may be placed where.

import { countryOptionFor, flagFor } from '@/lib/showcaseOptions';
import { regionNamesFor, hasRegionList } from '@/lib/locationRegions';
import { cityNamesFor, hasCityList } from '@/lib/locationCities';

export { regionNamesFor, hasRegionList, cityNamesFor, hasCityList };

export const LOCATION_VISIBILITY = ['private', 'country', 'city'];

export const LOCATION_VISIBILITY_OPTIONS = [
  {
    value: 'private',
    label: 'Keep my location private',
    detail: 'No country, state or city is shown, and you are not placed in any location showcase.',
  },
  {
    value: 'country',
    label: 'Show country only',
    detail: 'Your country can appear on your card and in your country showcase. No state, region or city is ever shown.',
  },
  {
    value: 'city',
    label: 'Show city and country',
    detail: 'Your city and country can appear on your card and in your city, state and country showcases.',
  },
];

export function locationVisibilityLabel(value) {
  const match = LOCATION_VISIBILITY_OPTIONS.find((option) => option.value === value);
  return match ? match.label : LOCATION_VISIBILITY_OPTIONS[0].label;
}

// What a visitor would actually see, in one line the member can check.
export function publicLocationSummary({ country_code, country, city, location_visibility }) {
  const visibility = LOCATION_VISIBILITY.includes(location_visibility) ? location_visibility : 'private';
  if (visibility === 'private') return 'No location is shown publicly.';
  const name = countryOptionFor(country_code)?.name || country || '';
  if (!name) return 'Choose your country to show it.';
  if (visibility === 'city') {
    const cityName = String(city || '').trim();
    return cityName ? `${flagFor(country_code)} ${cityName}, ${name}` : `${flagFor(country_code)} ${name} (add a city to show it)`;
  }
  return `${flagFor(country_code)} ${name}`;
}

export function isManualLocation(source) {
  return source === 'manual';
}

// True only when the member has authorised a geographic placement of this
// precision: 'country' authorises country and continental grouping, 'city'
// additionally authorises state and city placement.
export function authorizesPrecision(locationVisibility, precision) {
  const visibility = LOCATION_VISIBILITY.includes(locationVisibility) ? locationVisibility : 'private';
  if (visibility === 'private') return false;
  if (precision === 'city') return visibility === 'city';
  return true;
}