import React from 'react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import CaliforniaSEO from '@/components/california/CaliforniaSEO';
import CaliforniaExplore from '@/components/california/CaliforniaExplore';
import FloridaSocialPhone from '@/components/florida/FloridaSocialPhone';

const artwork = 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/8d7aec732_generated_image.png';

export default function BaddiesCalifornia() {
  return <div className="min-h-screen bg-foreground text-background">
    <CaliforniaSEO />
    <main>
      <section aria-label="Baddie California" className="mx-auto max-w-screen-2xl">
        <div className="relative flex min-h-[520px] items-end overflow-hidden sm:min-h-[620px]">
          <Image src={artwork} alt="California creators together beneath palm trees at golden hour" fittingType="fill" loading="eager" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/60 to-transparent sm:bg-gradient-to-r sm:from-foreground sm:via-foreground/70 sm:to-transparent" />
          <div className="relative z-10 max-w-2xl px-6 pb-12 pt-32 sm:px-12 sm:pb-20">
            <p className="text-xs font-bold uppercase tracking-widest text-florida-blush">Baddie California · Creator connections</p>
            <h1 className="mt-4 font-serif text-5xl leading-tight sm:text-7xl">California is tapping in.</h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-background/80">One profile for your socials, content and business. Share your world by link, QR or NFC card, from LA to the Bay and beyond.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="rounded-full bg-florida-hot px-7 py-3 text-sm font-bold text-foreground hover:bg-florida-blush">Create Free Profile</Link>
              <Link to="/order" className="rounded-full border border-background/50 px-7 py-3 text-sm font-bold hover:border-florida-blush hover:text-florida-blush">Get Your BaddieCard</Link>
            </div>
          </div>
        </div>
        <FloridaSocialPhone />
      </section>
      <CaliforniaExplore />
      <section className="border-t border-background/10 px-5 py-16 text-center sm:py-20">
        <p className="text-xs font-bold uppercase tracking-widest text-florida-blush">The California connection</p>
        <h2 className="mx-auto mt-4 max-w-2xl font-serif text-4xl sm:text-5xl">Your people. Your page. One tap away.</h2>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-background/75">Bring your socials, content and business together in one place, ready to share wherever California takes you.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Link to="/register" className="rounded-full bg-florida-hot px-7 py-3 text-sm font-bold text-foreground hover:bg-florida-blush">Create Free Profile</Link><Link to="/pricing" className="rounded-full border border-background/40 px-7 py-3 text-sm font-bold hover:border-florida-blush">See pricing</Link></div>
      </section>
    </main>
    <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-background/10 px-5 py-7 text-sm text-background/75 sm:px-8"><Link to="/" className="font-serif text-lg text-background">Baddie California</Link><div className="flex gap-5"><Link to="/privacy-policy" className="hover:text-background">Privacy Policy</Link><Link to="/terms-of-use" className="hover:text-background">Terms of Use</Link></div></footer>
  </div>;
}