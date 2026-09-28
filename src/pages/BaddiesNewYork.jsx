import React from 'react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import NewYorkSEO from '@/components/newyork/NewYorkSEO';
import NewYorkExplore from '@/components/newyork/NewYorkExplore';
import FloridaSocialPhone from '@/components/florida/FloridaSocialPhone';

const newYorkArtwork = 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/0990b565b_baddietapnewyork.png';

export default function BaddiesNewYork() {
  return <div className="min-h-screen bg-[#08050a] text-white">
    <NewYorkSEO />
    <header className="border-b border-white/10 px-5 py-4 sm:px-8">
      <nav aria-label="New York navigation" className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
        <Link to="/" className="font-serif text-2xl font-bold tracking-tight">Baddie <span className="text-pink-400 italic">New York</span></Link>
        <div className="flex flex-wrap items-center gap-4 text-sm font-semibold"><a href="#explore" className="hover:text-pink-300">Explore New York</a><Link to="/pricing" className="hover:text-pink-300">Pricing</Link><Link to="/register" className="rounded-full bg-pink-500 px-5 py-2.5 text-black hover:bg-pink-400">Create Free Profile</Link></div>
      </nav>
    </header>
    <main>
      <section aria-label="Baddies New York" className="mx-auto max-w-[1600px]">
        <h1 className="sr-only">Baddie New York — One tap. One profile. All your links.</h1>
        <div className="relative aspect-[1024/430] w-full overflow-hidden bg-black">
          <Image src={newYorkArtwork} alt="Baddie New York creator campaign with five women, the New York skyline and a BaddieLink phone" originWidth={1024} originHeight={576} fittingType="fill" focalPointX={0.5} focalPointY={0.27} loading="eager" className="block h-full w-full object-cover" />
          <Link to="/order" aria-label="Get your BaddieTap card" className="absolute left-[3%] top-[78%] h-[9%] w-[17%] rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"><span className="sr-only">Get Your BaddieTap</span></Link>
          <Link to="/register" aria-label="Create your BaddieLink" className="absolute left-[21%] top-[78%] h-[9%] w-[19%] rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"><span className="sr-only">Create Your BaddieLink</span></Link>
        </div>
        <FloridaSocialPhone />
        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-pink-500/30 px-5 py-7">
          <Link to="/register" className="rounded-full bg-pink-500 px-7 py-3 text-sm font-bold text-black transition-colors hover:bg-pink-400">Create Free Profile</Link>
          <Link to="/order" className="rounded-full border border-white/40 px-7 py-3 text-sm font-bold transition-colors hover:border-pink-400 hover:text-pink-300">Get Your BaddieCard</Link>
        </div>
      </section>
      <NewYorkExplore />
      <section className="border-t border-white/10 px-5 py-16 text-center sm:py-20">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-pink-300">The New York connection</p>
        <h2 className="mx-auto mt-4 max-w-2xl font-serif text-4xl sm:text-5xl">Your people. Your page. One tap away.</h2>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-zinc-300">Bring your socials, content and business together in one profile. Share it by link, QR or NFC card wherever you go in New York City.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Link to="/register" className="rounded-full bg-pink-500 px-7 py-3 text-sm font-bold text-black hover:bg-pink-400">Create Free Profile</Link><Link to="/pricing" className="rounded-full border border-white/40 px-7 py-3 text-sm font-bold hover:border-pink-400">See pricing</Link></div>
      </section>
    </main>
    <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 px-5 py-7 text-sm text-zinc-300 sm:px-8"><Link to="/" className="font-serif text-lg text-white">Baddie New York</Link><div className="flex gap-5"><Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link><Link to="/terms-of-use" className="hover:text-white">Terms of Use</Link></div></footer>
  </div>;
}