import React, { useState } from 'react';
import LocationCombobox from '@/components/profile/LocationCombobox';
import { flagFor } from '@/lib/showcaseOptions';
import { MEMBER_COUNTRIES } from '@/lib/memberLocation';
import {
  LOCATION_VISIBILITY_OPTIONS,
  cityNamesFor,
  hasCityList,
  hasRegionList,
  publicLocationSummary,
  regionNamesFor,
} from '@/lib/locationOptions';

// The one set of location controls, used identically in the post-verification
// onboarding step and under Edit Profile. Country drives the region list, and
// the region drives the city list; any country or region without a list falls
// back to a typed answer that is stored as a manual (unverified) entry.

const COUNTRY_CHOICES = MEMBER_COUNTRIES.map((option) => ({
  value: option.code,
  label: `${flagFor(option.code)} ${option.name}`.trim(),
}));

export default function LocationControls({ value, onChange, disabled = false, idPrefix = 'location' }) {
  const [manualRegion, setManualRegion] = useState(value.location_source === 'manual');
  const [manualCity, setManualCity] = useState(value.location_source === 'manual');

  const countryCode = value.country_code || '';
  const regionNames = regionNamesFor(countryCode);
  const regionHasList = hasRegionList(countryCode);
  const cityNames = cityNamesFor(countryCode, value.admin_region);
  const cityHasList = hasCityList(countryCode, value.admin_region);

  const patch = (fields) => onChange(fields);

  const selectCountry = (code) => {
    setManualRegion(false);
    setManualCity(false);
    patch({ country_code: code, admin_region: '', city: '', location_source: code ? 'directory' : 'unset' });
  };

  const setRegion = (name, manual) => {
    setManualRegion(manual);
    patch({
      admin_region: name,
      city: '',
      location_source: manual || manualCity ? 'manual' : 'directory',
    });
  };

  const setCity = (name, manual) => {
    setManualCity(manual);
    patch({
      city: name,
      location_source: manualRegion || manual ? 'manual' : 'directory',
    });
  };

  const visibility = value.location_visibility || 'private';

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <LocationCombobox
          id={`${idPrefix}-country`}
          label="Country"
          value={countryCode}
          options={COUNTRY_CHOICES}
          placeholder="Search countries"
          disabled={disabled}
          onChange={selectCountry}
        />

        {regionHasList ? (
          <LocationCombobox
            id={`${idPrefix}-region`}
            label="State / province / region"
            value={value.admin_region || ''}
            options={regionNames.map((name) => ({ value: name, label: name }))}
            placeholder="Search states, provinces or regions"
            allowManual={!['US', 'CA'].includes(countryCode)}
            disabled={disabled}
            onChange={setRegion}
            hint={manualRegion ? 'Typed by hand — saved as unverified.' : undefined}
          />
        ) : (
          <LocationCombobox
            id={`${idPrefix}-region`}
            label="State / province / region"
            value={value.admin_region || ''}
            options={[]}
            allowManual
            placeholder={countryCode ? 'Type your state, province or region' : 'Choose a country first'}
            disabled={disabled || !countryCode}
            onChange={setRegion}
            hint={countryCode
              ? 'We do not have a list for this country yet, so type the answer. Typed answers are saved as unverified.'
              : 'Some countries have states or provinces and some do not — this stays optional.'}
          />
        )}

        <LocationCombobox
          id={`${idPrefix}-city`}
          label="City you represent"
          value={value.city || ''}
          options={cityNames.map((name) => ({ value: name, label: name }))}
          allowManual
          placeholder={countryCode ? 'Search or type your city' : 'Choose a country first'}
          disabled={disabled || !countryCode}
          onChange={setCity}
          hint={manualCity
            ? 'Typed by hand — saved as unverified, with no checkmark.'
            : (countryCode && !cityHasList
              ? 'We do not have a city list for this country yet, so type your city. Typed cities are unverified.'
              : 'Search the list, or type a city that is missing.')}
        />
      </div>

      <fieldset className="rounded-2xl border border-white/10 bg-black/20 p-4">
        <legend className="px-2 text-[11px] font-semibold uppercase tracking-wider text-white/60">Who can see your location</legend>
        <div className="mt-2 space-y-3">
          {LOCATION_VISIBILITY_OPTIONS.map((option) => (
            <label key={option.value} className="flex cursor-pointer items-start gap-3 text-sm text-white/80">
              <input
                type="radio"
                name={`${idPrefix}-visibility`}
                value={option.value}
                checked={visibility === option.value}
                disabled={disabled}
                onChange={() => patch({ location_visibility: option.value })}
                className="mt-0.5 h-4 w-4 accent-fuchsia-500"
              />
              <span>
                {option.label}
                <span className="mt-0.5 block text-[11px] leading-snug text-white/45">{option.detail}</span>
              </span>
            </label>
          ))}
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-white/45">
          Now showing: <span className="text-white/70">{publicLocationSummary(value)}</span>
        </p>
        <p className="mt-2 text-[11px] leading-relaxed text-white/40">
          If you hide your city, you are left out of city showcases entirely — being listed in a city would give it away.
          Country-only members are only placed in country showcases. We never collect GPS, a home address or a device location.
        </p>
      </fieldset>
    </div>
  );
}