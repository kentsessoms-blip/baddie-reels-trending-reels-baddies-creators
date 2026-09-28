import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const hubs = [
  ['Lagos', 'Nigeria', '01'], ['Accra', 'Ghana', '02'],
  ['Nairobi', 'Kenya', '03'], ['Cape Town', 'South Africa', '04'],
  ['Dakar', 'Senegal', '05'], ['Cairo', 'Egypt', '06'],
];

export default function AfricaHubs() {
  return (
    <section id="explore" className="bg-africa-surface px-5 py-20 text-africa-cream sm:px-8 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-africa-gold">Across the continent</p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <h2 className="max-w-2xl font-serif text-4xl leading-tight sm:text-5xl">Every city has a story. <em className="text-africa-gold">Share yours.</em></h2>
          <p className="max-w-xs text-sm leading-relaxed text-africa-muted">From local communities to global audiences, your page makes it easy to be found and remembered.</p>
        </div>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {hubs.map(([city, country, number]) => (
            <article key={city} className="group flex min-h-44 flex-col justify-between rounded-2xl border border-africa-gold/20 bg-africa-panel p-6 transition hover:border-africa-gold/70">
              <span className="text-xs tracking-widest text-africa-gold">{number} / {country.toUpperCase()}</span>
              <div className="flex items-end justify-between"><h3 className="font-serif text-3xl">{city}</h3><ArrowUpRight className="text-africa-gold" size={22} aria-hidden="true" /></div>
            </article>
          ))}
        </div>
        <Link to="/register" className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-africa-gold underline underline-offset-4 hover:text-africa-cream">Put your city on the map <ArrowUpRight size={16} /></Link>
      </div>
    </section>
  );
}