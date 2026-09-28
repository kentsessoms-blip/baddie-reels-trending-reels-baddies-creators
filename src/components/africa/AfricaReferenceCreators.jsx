import React from 'react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import { launchCountries } from '@/components/africa/countryData';

export default function AfricaReferenceCreators() {
  return <section id="featured" className="bg-africa-paper text-africa-ink py-8 sm:py-12">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-4 mb-5"><div><h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Creator <span className="text-africa-pink">Spotlight</span></h2><p className="text-xs text-africa-ink/65 mt-1">Explore creator communities in our launch countries</p></div><Link to="/africa#regions" className="text-xs sm:text-sm font-bold hover:text-africa-pink whitespace-nowrap">Explore All →</Link></div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 sm:gap-3">{launchCountries.map(country => <Link to={`/${country.slug}`} key={country.slug} className="relative aspect-[3/4] rounded-lg overflow-hidden group shadow-md"><Image src={country.image} alt={`Creator portrait representing ${country.name}`} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" /><div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-africa-ink/90 to-transparent" /><span className="absolute left-3 bottom-3 text-africa-paper font-bold text-xs sm:text-sm">{country.flag} {country.name}</span></Link>)}</div>
    </div>
  </section>;
}