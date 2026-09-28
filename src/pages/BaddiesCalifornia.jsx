import React from 'react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import CaliforniaSEO from '@/components/california/CaliforniaSEO';
import CaliforniaExplore from '@/components/california/CaliforniaExplore';
import FloridaSocialPhone from '@/components/florida/FloridaSocialPhone';

const artwork = 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/8d7aec732_generated_image.png';

export default function BaddiesCalifornia() {
  return <div className="min-h-screen bg-[#08050a] text-white">
    <CaliforniaSEO />
    <main>
      <section aria-label="Baddie California" className="mx-auto max-w-[1600px]">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-black sm:aspect-[1024/516]">
          <Image src={artwork} alt="California creators together beneath palm trees at golden hour" fittingType="fill" loading="eager" className="absolute inset-0 block h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent sm:bg-gradient-to-r sm:from-black/85 sm:via-black/50 sm:to-transparent" />
          <div className="absolute inset-y-0 left-0 flex w-full flex-col justify-end px-6 pb-8 sm:w-[60%] sm:justify-center sm:px-[4%] sm:pb-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-pink-300 sm:text-xs">Baddie California · Creator connections</p>
            <h1 className="mt-3 font-serif text-3xl leading-tight sm:text-5xl lg:text-7xl">California is tapping in.</h1>
            <p className="mt-3 max-w-md text-xs leading-5 text-zinc-200 sm:text-base sm:leading-7">One profile for your socials, content and business. Share your world by link, QR or NFC card, from LA to the Bay and beyond.</p>
            <div className="mt-4 flex flex-wrap gap-2 sm:mt-6 sm:gap-3">
              <Link to="/register" className="rounded-full bg-pink-500 px-4 py-2 text-xs font-bold text-black hover:bg-pink-400 sm:px-7 sm:py-3 sm:text-sm">Create Free Profile</Link>
              <Link to="/order" className="rounded-full border border-white/40 px-4 py-2 text-xs font-bold hover:border-pink-400 hover:text-pink-300 sm:px-7 sm:py-3 sm:text-sm">Get Your BaddieCard</Link>
            </div>
          </div>
        </div>
        <FloridaSocialPhone />
        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-pink-500/30 px-5 py-7">
          <Link to="/register" className="rounded-full bg-pink-500 px-7 py-3 text-sm font-bold text-black transition-colors hover:bg-pink-400">Create Free Profile</Link>
          <Link to="/order" className="rounded-full border border-white/40 px-7 py-3 text-sm font-bold transition-colors hover:border-pink-400 hover:text-pink-300">Get Your BaddieCard</Link>
        </div>
      </section>
      <CaliforniaExplore />
      <section className="border-t border-white/10 px-5 py-16 text-center sm:py-20">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-pink-300">The California connection</p>
        <h2 className="mx-auto mt-4 max-w-2xl font-serif text-4xl sm:text-5xl">Your people. Your page. One tap away.</h2>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-zinc-300">Bring your socials, content and business together in one place, ready to share wherever California takes you.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Link to="/register" className="rounded-full bg-pink-500 px-7 py-3 text-sm font-bold text-black hover:bg-pink-400">Create Free Profile</Link><Link to="/pricing" className="rounded-full border border-white/40 px-7 py-3 text-sm font-bold hover:border-pink-400">See pricing</Link></div>
      </section>
    </main>
    <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 px-5 py-7 text-sm text-zinc-300 sm:px-8"><Link to="/" className="font-serif text-lg text-white">Baddie California</Link><div className="flex gap-5"><Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link><Link to="/terms-of-use" className="hover:text-white">Terms of Use</Link></div></footer>
  </div>;
}