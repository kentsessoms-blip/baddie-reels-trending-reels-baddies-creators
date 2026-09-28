import React from 'react';
import { Link } from 'react-router-dom';

const cities = [
  { name: 'Miami', line: 'Where style meets the spotlight.', detail: 'Share your world from the beach to the after-hours scene.' },
  { name: 'Orlando', line: 'Make every connection count.', detail: 'Bring your creative community together in one place.' },
  { name: 'Tampa', line: 'Your next connection is close.', detail: 'Meet, create and grow across the Gulf Coast.' },
];

export default function FloridaExploreCities() {
  return <section id="explore" className="border-t border-white/10 bg-[#130918] px-5 py-16 sm:px-8 sm:py-20">
    <div className="mx-auto max-w-7xl">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-pink-300">Florida creator hubs</p>
      <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Explore Florida</h2>
      <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-300">From Miami to Orlando to Tampa, make it easier for your people to find everything you do.</p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {cities.map(city => <article key={city.name} className="rounded-2xl border border-pink-400/25 bg-white/5 p-7">
          <h3 className="font-serif text-3xl text-pink-300">{city.name}</h3>
          <p className="mt-4 text-lg font-medium">{city.line}</p>
          <p className="mt-2 min-h-14 text-sm leading-6 text-zinc-300">{city.detail}</p>
          <Link to="/register" className="mt-5 inline-block text-sm font-bold text-pink-300 underline underline-offset-4 hover:text-white">Create your profile →</Link>
        </article>)}
      </div>
    </div>
  </section>;
}