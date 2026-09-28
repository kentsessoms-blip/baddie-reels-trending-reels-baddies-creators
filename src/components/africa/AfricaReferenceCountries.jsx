import React from 'react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import { destinationCards } from '@/components/africa/referenceData';

export default function AfricaReferenceCountries() {
  return <section id="explore" className="bg-africa-paper text-africa-ink py-10 sm:py-14">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-4 mb-5"><h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Explore Africa</h2><Link to="/africa#regions" className="text-xs sm:text-sm font-bold hover:text-africa-pink whitespace-nowrap">View All Countries →</Link></div>
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2 sm:gap-3">{destinationCards.map(country => {
        const contents = <><Image src={country.scenicImage} alt={`${country.name} destination`} className="absolute inset-0 w-full h-full object-cover" loading="lazy" /><div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-africa-ink/90 to-transparent" /><span className="absolute bottom-2 left-2 text-africa-paper text-[11px] sm:text-xs font-bold drop-shadow-md">{country.flag} {country.name}</span>{!country.available && <span className="absolute top-2 right-2 bg-africa-paper/90 text-africa-ink text-[9px] font-bold rounded px-1.5 py-0.5">Soon</span>}</>;
        return country.available ? <Link to={`/${country.slug}`} key={country.slug} className="relative aspect-[4/3] sm:aspect-[3/4] overflow-hidden rounded-lg shadow-sm hover:ring-2 ring-africa-pink focus-visible:ring-2">{contents}</Link> : <div key={country.slug} className="relative aspect-[4/3] sm:aspect-[3/4] overflow-hidden rounded-lg">{contents}</div>;
      })}</div>
    </div>
  </section>;
}