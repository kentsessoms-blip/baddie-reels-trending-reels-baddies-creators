import React from 'react';
import LandingSignupHeader from '@/components/LandingSignupHeader';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import CaliforniaSEO from '@/components/california/CaliforniaSEO';
import CaliforniaExplore from '@/components/california/CaliforniaExplore';
import FloridaSocialPhone from '@/components/florida/FloridaSocialPhone';

const artwork = 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/88a35d345_generated_image.png';

export default function BaddiesCalifornia() {
  return <div className="min-h-screen bg-background text-foreground">
    <CaliforniaSEO />
    <LandingSignupHeader />
    <main>
      <section aria-label="Baddies of California" className="mx-auto max-w-[1600px]">
        <div className="relative min-h-[460px] w-full overflow-hidden bg-black text-white sm:min-h-0 sm:aspect-[1024/516]">
          <Image src={artwork} alt="Baddie California creator campaign featuring women, California palms and a BaddieLink phone" fittingType="fill" loading="eager" className="absolute inset-0 block h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent sm:bg-gradient-to-r sm:from-black/65 sm:via-black/15 sm:to-transparent" />
          <div className="absolute inset-y-0 left-0 flex w-full flex-col justify-end px-6 pb-8 sm:w-[60%] sm:justify-center sm:px-[4%] sm:pb-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-pink-300 sm:text-xs">One tap. One profile. All your links.</p>
            <h1 className="mt-3 font-serif text-3xl font-bold leading-tight sm:text-5xl lg:text-7xl">Baddies of California</h1>
            <p className="mt-3 text-sm font-bold tracking-wide text-pink-300 sm:text-lg">baddielink.me</p>
            <p className="mt-3 max-w-md text-xs leading-5 text-zinc-200 sm:text-base sm:leading-7">California creators, your world in one beautiful link.</p>
            <div className="mt-5 flex flex-col gap-2 sm:mt-6 sm:flex-row sm:flex-wrap sm:gap-3">
              <Link to="/order" className="inline-flex min-h-11 items-center justify-center rounded-full bg-pink-500 px-6 py-2 text-sm font-bold text-black hover:bg-pink-400 sm:px-7 sm:py-3">Get Your BaddieTap</Link>
              <Link to="/register" className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/60 px-6 py-2 text-sm font-bold hover:border-pink-400 hover:text-pink-300 sm:px-7 sm:py-3">Create Your BaddieLink</Link>
            </div>
          </div>
        </div>
        <FloridaSocialPhone bright />
        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-border px-5 py-7">
          <Link to="/register" className="rounded-full bg-pink-500 px-7 py-3 text-sm font-bold text-black transition-colors hover:bg-pink-400">Create Free Profile</Link>
          <Link to="/order" className="rounded-full border border-foreground/40 px-7 py-3 text-sm font-bold transition-colors hover:border-florida-hot hover:text-florida-purple">Get Your BaddieCard</Link>
        </div>
      </section>
      <CaliforniaExplore />
      <section className="border-t border-border px-5 py-16 text-center sm:py-20">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-florida-purple">The California connection</p>
        <h2 className="mx-auto mt-4 max-w-2xl font-serif text-4xl sm:text-5xl">Your people. Your page. One tap away.</h2>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-muted-foreground">Bring your socials, content and business together in one profile. Share it by link, QR or NFC card wherever you go in California.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Link to="/register" className="rounded-full bg-pink-500 px-7 py-3 text-sm font-bold text-black hover:bg-pink-400">Create Free Profile</Link><Link to="/pricing" className="rounded-full border border-foreground/40 px-7 py-3 text-sm font-bold hover:border-florida-hot">See pricing</Link></div>
      </section>
    </main>
    <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-5 py-7 text-sm text-muted-foreground sm:px-8"><Link to="/" className="font-serif text-lg text-foreground">Baddies of California</Link><div className="flex gap-5"><Link to="/privacy-policy" className="hover:text-foreground">Privacy Policy</Link><Link to="/terms-of-use" className="hover:text-foreground">Terms of Use</Link></div></footer>
  </div>;
}