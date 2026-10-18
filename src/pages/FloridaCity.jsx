import React from 'react';
import LandingSignupButton from '@/components/LandingSignupButton';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import FloridaSEO from '@/components/florida/FloridaSEO';
import { floridaCities } from '@/components/florida/floridaCities';
import MobileNav from '@/components/nav/MobileNav';

export default function FloridaCity({ city }) {
  return <div className="min-h-screen bg-[#08050a] text-white">
    <FloridaSEO city={city} />
    <header className="border-b border-white/10 px-5 py-4 sm:px-8"><nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4" aria-label="Florida city navigation">
      <Link to="/florida" className="font-serif text-xl font-bold">Baddie Florida</Link>
      <div className="flex items-center gap-3"><LandingSignupButton /><MobileNav /></div>
    </nav></header>
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-12 sm:px-8 sm:pt-16">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-pink-300">Baddie Florida · {city.name}</p>
      <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight sm:text-6xl">{city.name} Is Tapping In 💗</h1>
      <p className="mt-4 text-lg font-semibold text-pink-300">Connect. Create. Tap. Be Seen.</p>
      <p className="mt-6 max-w-2xl text-base leading-8 text-zinc-300">{city.intro}</p>
      <div className="mt-8 flex flex-wrap gap-3"><Link to="/register" className="rounded-full bg-pink-500 px-7 py-3 text-sm font-bold text-black hover:bg-pink-400">Create Your BaddieLink</Link><Link to="/florida" className="rounded-full border border-white/40 px-7 py-3 text-sm font-bold hover:border-pink-400">Explore Florida</Link></div>
      <div className="mt-12 overflow-hidden rounded-2xl border border-white/10"><Image src="/images/florida-hero-no-store-badges.png" alt="BaddieTap Florida creator artwork" className="block aspect-[3/2] w-full object-cover" /></div>
      <section className="mt-16 border-t border-white/10 pt-10"><h2 className="font-serif text-3xl">Explore more Florida creator hubs</h2><div className="mt-6 flex flex-wrap gap-3">{floridaCities.filter(item => item.slug !== city.slug).map(item => <Link key={item.slug} to={`/florida/${item.slug}`} className="rounded-full border border-pink-400/40 px-5 py-2.5 text-sm font-semibold text-pink-200 hover:bg-pink-500/15">{item.name} →</Link>)}</div></section>
    </main>
  </div>;
}