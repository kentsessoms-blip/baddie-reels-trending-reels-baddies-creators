import React from 'react';

const places = [
  { name: 'DC', line: 'Make every introduction count.', detail: 'Bring your links, content and creative work into every connection.' },
  { name: 'Maryland', line: 'Show up with your whole world.', detail: 'Share your socials and business from one profile.' },
  { name: 'Washington', line: 'Your community, one tap away.', detail: 'Make it easy for new connections to find everything you create.' },
];

export default function DPWExplore() {
  return <section id="explore" className="border-t border-white/10 bg-[#130918] px-5 py-16 sm:px-8 sm:py-20">
    <div className="mx-auto max-w-7xl">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-pink-300">DPW creator hubs</p>
      <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Explore DPW</h2>
      <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-300">From DC to Maryland and Washington, put everything you do in one place.</p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {places.map(place => <article key={place.name} className="rounded-2xl border border-pink-400/25 bg-white/5 p-7">
          <h3 className="font-serif text-3xl text-pink-300">{place.name}</h3>
          <p className="mt-4 text-lg font-medium">{place.line}</p>
          <p className="mt-2 text-sm leading-6 text-zinc-300">{place.detail}</p>
        </article>)}
      </div>
    </div>
  </section>;
}