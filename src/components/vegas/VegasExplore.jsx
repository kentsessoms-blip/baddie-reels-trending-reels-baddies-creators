import React from 'react';

const neighborhoods = [
  { name: 'The Strip', line: 'Make every introduction count.', detail: 'Keep your links and creative work ready for every new connection.' },
  { name: 'Downtown Las Vegas', line: 'Show up with your whole world.', detail: 'One profile for your socials, content and business wherever you connect.' },
  { name: 'Arts District', line: 'Create your next connection.', detail: 'Share what you make and give your community one place to find you.' },
];

export default function VegasExplore() {
  return <section id="explore" className="border-t border-white/10 bg-[#130918] px-5 py-16 sm:px-8 sm:py-20">
    <div className="mx-auto max-w-7xl">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-pink-300">Las Vegas creator hubs</p>
      <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Explore Vegas</h2>
      <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-300">From the Strip to Downtown and the Arts District, make it easy for your people to find everything you do.</p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {neighborhoods.map(place => <article key={place.name} className="rounded-2xl border border-pink-400/25 bg-white/5 p-7">
          <h3 className="font-serif text-3xl text-pink-300">{place.name}</h3>
          <p className="mt-4 text-lg font-medium">{place.line}</p>
          <p className="mt-2 min-h-14 text-sm leading-6 text-zinc-300">{place.detail}</p>
        </article>)}
      </div>
    </div>
  </section>;
}