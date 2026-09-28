import React from 'react';

const boroughs = [
  { name: 'Manhattan', line: 'Make every introduction count.', detail: 'Bring your links and creative work into every new connection.' },
  { name: 'Brooklyn', line: 'Show up with your whole world.', detail: 'Share your socials, content and business from one profile.' },
  { name: 'Queens', line: 'Your community, one tap away.', detail: 'Make it easy for new connections to find everything you create.' },
  { name: 'The Bronx', line: 'Make your next connection yours.', detail: 'Give your work, socials and story one place to live.' },
  { name: 'Staten Island', line: 'Connect wherever you go.', detail: 'Keep your profile ready to share by link, QR or NFC card.' },
];

export default function NewYorkExplore() {
  return <section id="explore" className="border-t border-white/10 bg-[#130918] px-5 py-16 sm:px-8 sm:py-20">
    <div className="mx-auto max-w-7xl">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-pink-300">New York creator hubs</p>
      <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Explore New York</h2>
      <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-300">Across all five boroughs, make it easier for your people to find everything you do.</p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {boroughs.map(borough => <article key={borough.name} className="rounded-2xl border border-pink-400/25 bg-white/5 p-7">
          <h3 className="font-serif text-3xl text-pink-300">{borough.name}</h3>
          <p className="mt-4 text-lg font-medium">{borough.line}</p>
          <p className="mt-2 min-h-14 text-sm leading-6 text-zinc-300">{borough.detail}</p>
        </article>)}
      </div>
    </div>
  </section>;
}