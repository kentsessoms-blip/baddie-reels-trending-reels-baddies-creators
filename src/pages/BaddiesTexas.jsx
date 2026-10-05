import React from 'react';
import LandingSignupHeader from '@/components/LandingSignupHeader';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import TexasSEO from '@/components/texas/TexasSEO';
import TexasExplore from '@/components/texas/TexasExplore';

const artwork = 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/ed5b8c8d1_baddietexas.png';

export default function BaddiesTexas() {
  return <div className="min-h-screen bg-background text-foreground">
    <TexasSEO />
    <LandingSignupHeader />
    <main>
      <section aria-label="BaddieTap Texas" className="mx-auto max-w-[1600px]">
        <h1 className="sr-only">BaddieTap Texas — One Tap. One Profile. All Your Links.</h1>
        <div className="relative aspect-[1024/576] w-full overflow-hidden bg-black">
          <Image src={artwork} alt="BaddieTap Texas campaign with five cowgirls, Texas flag, Dallas skyline and a creator profile phone" originWidth={1024} originHeight={576} fittingType="fit" loading="eager" className="absolute inset-0 block h-full w-full" />
          <Link to="/" aria-label="Visit BaddieTap" className="absolute bottom-[8%] left-[2.5%] h-[12%] w-[36%] rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"><span className="sr-only">BaddieTap.com</span></Link>
        </div>
        <div className="px-5 pt-8 text-center sm:hidden">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Texas creator edition</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight">One tap. One profile. All your links.</h2>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground">Your socials, work and business together in one place.</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 border-b border-border px-5 py-7">
          <Link to="/register" className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-primary px-7 py-3 text-sm font-bold text-primary-foreground hover:opacity-85 sm:w-auto">Create Free Profile</Link>
        </div>
      </section>
      <TexasExplore />
      <section className="border-t border-border px-5 py-16 text-center sm:py-20">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-muted-foreground">The Texas connection</p>
        <h2 className="mx-auto mt-4 max-w-2xl font-serif text-4xl sm:text-5xl">Your people. Your page. One tap away.</h2>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-muted-foreground">Bring your socials, content and business together in one profile. Share it by link, QR or NFC card wherever you go in Texas.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Link to="/register" className="rounded-full bg-primary px-7 py-3 text-sm font-bold text-primary-foreground hover:opacity-85">Create Free Profile</Link><Link to="/pricing" className="rounded-full border border-border px-7 py-3 text-sm font-bold hover:bg-secondary">See pricing</Link></div>
      </section>
    </main>
    <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-5 py-7 text-sm text-muted-foreground sm:px-8"><Link to="/" className="font-serif text-lg text-foreground">BaddieTap Texas</Link><div className="flex gap-5"><Link to="/privacy-policy" className="hover:text-foreground">Privacy Policy</Link><Link to="/terms-of-use" className="hover:text-foreground">Terms of Use</Link></div></footer>
  </div>;
}