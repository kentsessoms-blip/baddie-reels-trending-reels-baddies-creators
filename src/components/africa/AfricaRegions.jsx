import React from 'react';
import { Link } from 'react-router-dom';
import { launchCountries, regions } from '@/components/africa/countryData';

export default function AfricaRegions() {
  return <section id="regions" className="bg-[#09060c] text-white py-16 sm:py-20 border-y border-white/10">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <p className="text-xs uppercase tracking-[0.25em] font-bold text-[#ff27ad]">Explore by region</p>
      <h2 className="font-serif text-3xl sm:text-4xl mt-3 mb-8">Find your corner of Africa</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {regions.map(region => <div key={region.name} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <h3 className="text-lg font-semibold mb-4">{region.name}</h3>
          <div className="flex flex-wrap gap-2">
            {launchCountries.filter(country => country.region === region.name).map(country =>
              <Link key={country.slug} to={`/${country.slug}`} className="rounded-full bg-[#ff27ad]/15 border border-[#ff27ad]/40 px-3 py-2 text-sm text-white hover:bg-[#ff27ad]/30">{country.flag} {country.name}</Link>
            )}
            {region.later.map(name => <span key={name} className="rounded-full border border-white/15 px-3 py-2 text-sm text-[#b8aeb7]" title="Coming later">{name} · Soon</span>)}
          </div>
        </div>)}
      </div>
    </div>
  </section>;
}