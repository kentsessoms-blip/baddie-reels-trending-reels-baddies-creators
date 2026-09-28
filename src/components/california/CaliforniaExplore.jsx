import React from 'react';

const cities = [
  { name: 'Los Angeles', line: 'Own your next introduction.', detail: 'Share your creative world from the studio to the spotlight.' },
  { name: 'San Francisco', line: 'Make every connection count.', detail: 'Give your community one place to find your work and links.' },
  { name: 'San Diego', line: 'Keep your world close.', detail: 'Connect your content, socials and business on one page.' },
  { name: 'Oakland', line: 'Show up as yourself.', detail: 'Bring your story and every project into one profile.' },
  { name: 'Sacramento', line: 'Your next connection starts here.', detail: 'Be ready to share by link, QR or NFC card wherever you go.' },
];

export default function CaliforniaExplore() {
  return <section id="explore" className="border-t border-background/10 bg-foreground px-5 py-16 sm:px-8 sm:py-20">
    <div className="mx-auto max-w-7xl">
      <p className="text-xs font-bold uppercase tracking-widest text-florida-blush">California creator hubs</p>
      <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Explore California</h2>
      <p className="mt-4 max-w-xl text-sm leading-7 text-background/75">From Southern California to the Bay Area and the capital, keep your people one tap away.</p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {cities.map(city => <article key={city.name} className="rounded-2xl border border-florida-hot/25 bg-background/5 p-7">
          <h3 className="font-serif text-3xl text-florida-blush">{city.name}</h3>
          <p className="mt-4 text-lg font-medium">{city.line}</p>
          <p className="mt-2 min-h-14 text-sm leading-6 text-background/75">{city.detail}</p>
        </article>)}
      </div>
    </div>
  </section>;
}