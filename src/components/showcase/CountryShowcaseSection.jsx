import React from 'react';
import CreatorShowcase from '@/components/showcase/CreatorShowcase';
import { countryCodeForName } from '@/lib/showcaseOptions';

// Country pages reuse this ONE parameterised implementation — no page rebuilds
// cards per place. Eligibility, approval and privacy rules are identical to
// every other surface, so a country page can never surface a private profile.
export default function CountryShowcaseSection({ countryName, heading, note }) {
  const countryCode = countryCodeForName(countryName);
  if (!countryCode) return null;

  return (
    <section className="border-y border-white/10 bg-[#070508] px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
          {heading || `DISCOVER BADDIES ACROSS ${String(countryName).toUpperCase()}`}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-white/55">
          Real members who chose {countryName} and opted in to discovery. Only the details they approved are shown.
        </p>
        <div className="mt-6">
          <CreatorShowcase
            query={{ scope: 'country', country_code: countryCode, country_label: countryName }}
            limit={10}
            ariaLabel={`Baddies across ${countryName}`}
            note={note}
          />
        </div>
      </div>
    </section>
  );
}