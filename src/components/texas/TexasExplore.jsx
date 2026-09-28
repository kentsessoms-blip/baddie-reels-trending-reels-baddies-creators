import React from 'react';

const cities = [
  { name: 'Dallas', line: 'Make every introduction count.', detail: 'Put your links, work and story in one place to share.' },
  { name: 'Houston', line: 'Your world, one tap away.', detail: 'Connect your community with all the things you create.' },
  { name: 'Austin', line: 'Stand out and stay connected.', detail: 'Give every new connection an easy way to find you.' },
  { name: 'San Antonio', line: 'Share more than a name.', detail: 'Bring your socials, content and business together.' },
  { name: 'Fort Worth', line: 'Make the next connection yours.', detail: 'Keep your profile ready to share by link, QR or NFC card.' },
];

export default function TexasExplore() {
  return <section id="explore" className="border-t border-border bg-secondary px-5 py-16 sm:px-8 sm:py-20">
    <div className="mx-auto max-w-7xl">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground">Texas creator hubs</p>
      <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Explore Texas</h2>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">From Dallas to Houston and beyond, make it easy for your people to find everything you do.</p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {cities.map(city => <article key={city.name} className="rounded-2xl border border-border bg-card p-7">
          <h3 className="font-serif text-3xl text-foreground">{city.name}</h3>
          <p className="mt-4 text-lg font-medium">{city.line}</p>
          <p className="mt-2 min-h-14 text-sm leading-6 text-muted-foreground">{city.detail}</p>
        </article>)}
      </div>
    </div>
  </section>;
}