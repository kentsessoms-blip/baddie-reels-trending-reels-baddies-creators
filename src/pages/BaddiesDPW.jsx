import React from 'react';
import LandingSignupButton from '@/components/LandingSignupButton';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import DPWSEO from '@/components/dpw/DPWSEO';
import DPWExplore from '@/components/dpw/DPWExplore';
import FloridaSocialPhone from '@/components/florida/FloridaSocialPhone';
import MobileNav from '@/components/nav/MobileNav';

const heroImage = 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/b6664160f_generated_image.png';

export default function BaddiesDPW() {
  return <div className="min-h-screen bg-[#08050a] text-white">
    <DPWSEO image={heroImage} />
    <header className="border-b border-white/10 px-5 py-4 sm:px-8">
      <nav aria-label="DPW navigation" className="mx-auto flex max-w-7xl flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <Link to="/" className="font-serif text-2xl font-bold tracking-tight">Baddie<span className="text-pink-400 italic">Tap</span></Link>
        <div className="flex flex-wrap items-center gap-4 text-sm font-semibold"><a href="#explore" className="hover:text-pink-300">Explore DPW</a><Link to="/pricing" className="hover:text-pink-300">Pricing</Link><LandingSignupButton /><MobileNav /></div>
      </nav>
    </header>
    <main>
      <section aria-label="Baddies DPW" className="mx-auto max-w-[1600px]">
        <div className="px-5 py-10 text-center sm:py-12"><p className="text-[11px] font-bold uppercase leading-5 tracking-[0.18em] text-pink-300 sm:text-xs sm:tracking-[0.25em]">Baddies DPW | DC, Maryland &amp; Washington</p><h1 className="mt-4 font-serif text-3xl leading-tight sm:text-6xl">DPW Is Tapping In 💗</h1><p className="mt-4 text-base font-semibold text-pink-200 sm:text-lg">Connect. Create. Tap. Be Seen.</p></div>
        <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#130918]">
          <Image src={heroImage} alt="Black woman creator holding her phone in an editorial city portrait" fittingType="fill" focalPointX={0.68} focalPointY={0.42} loading="eager" className="block h-full w-full object-cover object-top" />
        </div>
        <FloridaSocialPhone />
        <div className="flex flex-col items-stretch justify-center gap-3 border-t border-pink-500/30 px-5 py-7 sm:flex-row sm:items-center">
          <Link to="/register" className="inline-flex min-h-12 items-center justify-center rounded-full bg-pink-500 px-7 py-3 text-sm font-bold text-black transition-colors hover:bg-pink-400">Create Free Profile</Link>
          <Link to="/order" className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/40 px-7 py-3 text-sm font-bold transition-colors hover:border-pink-400 hover:text-pink-300">Get Your BaddieCard</Link>
        </div>
      </section>
      <DPWExplore />
      <section className="border-t border-white/10 px-5 py-16 text-center sm:py-20">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-pink-300">The DPW connection</p>
        <h2 className="mx-auto mt-4 max-w-2xl font-serif text-4xl sm:text-5xl">Your people. Your page. One tap away.</h2>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-zinc-300">Bring your socials, content and business together in one profile. Share it by link, QR or NFC card wherever you go.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Link to="/register" className="rounded-full bg-pink-500 px-7 py-3 text-sm font-bold text-black hover:bg-pink-400">Create Free Profile</Link><Link to="/pricing" className="rounded-full border border-white/40 px-7 py-3 text-sm font-bold hover:border-pink-400">See pricing</Link></div>
      </section>
    </main>
    <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 px-5 py-7 text-sm text-zinc-300 sm:px-8"><Link to="/" className="font-serif text-lg text-white">Baddies DPW</Link><div className="flex gap-5"><Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link><Link to="/terms-of-use" className="hover:text-white">Terms of Use</Link></div></footer>
  </div>;
}