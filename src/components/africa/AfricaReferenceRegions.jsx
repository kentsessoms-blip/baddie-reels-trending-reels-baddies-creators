import React from 'react';
import { Link } from 'react-router-dom';
import { launchCountries, regions } from '@/components/africa/countryData';

export default function AfricaReferenceRegions() {
  return <section id="regions" className="bg-africa-paper text-africa-ink py-10 sm:py-14 border-t border-africa-ink/10">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h2 className="text-2xl sm:text-3xl font-extrabold mb-2">Explore by Region</h2><p className="text-sm text-africa-ink/65 mb-6">Discover the launch markets and see where we're headed next.</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">{regions.map(region => <div key={region.name} className="rounded-xl border border-africa-ink/10 bg-africa-ink/5 p-4"><h3 className="font-bold mb-3">{region.name}</h3><div className="flex flex-wrap gap-2">{launchCountries.filter(country => country.region === region.name).map(country => <Link key={country.slug} to={`/${country.slug}`} className="text-xs font-semibold px-2.5 py-1.5 rounded-full bg-africa-pink text-africa-paper hover:opacity-90">{country.flag} {country.name}</Link>)}{region.later.map(name => <span key={name} className="text-xs px-2.5 py-1.5 rounded-full border border-africa-ink/15" title="Coming later">{name} · Soon</span>)}</div></div>)}</div>
    </div>
  </section>;
}