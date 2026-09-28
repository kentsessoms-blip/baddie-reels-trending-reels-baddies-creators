import React from 'react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import { destinationCards } from '@/components/africa/referenceData';

export default function AfricaCountryConnectCity({ country, content }) {
  const destination = destinationCards.find(item => item.slug === country.slug);
  return <section className="bg-africa-paper text-africa-ink py-12 sm:py-16">
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 grid md:grid-cols-2 gap-8 md:gap-12 items-center">
      <div className="relative h-64 sm:h-80 md:h-96 overflow-hidden rounded-2xl"><Image src={destination.scenicImage} alt={`${country.city}, ${country.name}`} className="w-full h-full object-cover" loading="lazy" /></div>
      <div><p className="text-africa-pink text-xs font-bold tracking-widest uppercase">{country.city} · {country.name}</p><h2 className="text-3xl sm:text-4xl font-black tracking-tight mt-3">{content.cityTitle}</h2><p className="text-africa-ink/70 leading-relaxed mt-4">{content.cityCopy}</p><Link to="/register" className="inline-flex mt-6 text-sm font-bold text-africa-pink hover:underline">Join Baddies.Africa →</Link></div>
    </div>
  </section>;
}