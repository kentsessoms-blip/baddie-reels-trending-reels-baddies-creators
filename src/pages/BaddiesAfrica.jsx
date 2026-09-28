import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import AfricaHeader from '@/components/africa/AfricaHeader';
import AfricaHero from '@/components/africa/AfricaHero';
import AfricaHubs from '@/components/africa/AfricaHubs';
import AfricaFooter from '@/components/africa/AfricaFooter';

export default function BaddiesAfrica() {
  useEffect(() => {
    const oldTitle = document.title;
    document.title = 'Baddie.Africa | Baddies Africa — Creator Pages & Digital Sharing';
    return () => { document.title = oldTitle; };
  }, []);

  return (
    <div className="min-h-screen bg-africa-surface text-africa-cream">
      <AfricaHeader />
      <main>
        <AfricaHero />
        <AfricaHubs />
        <section className="bg-africa-panel px-5 py-20 text-center sm:px-8 sm:py-24">
          <div className="mx-auto max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-africa-gold">Your page, your way</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">One place for <em className="text-africa-gold">everything you do.</em></h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-africa-muted sm:text-base">Bring your links, work, bookings, and contact details together in a page you can update anytime and share with anyone.</p>
            <Link to="/register" className="mt-8 inline-block rounded-full bg-africa-gold px-8 py-3.5 text-sm font-bold text-africa-surface transition hover:opacity-90">Start your BaddiePage</Link>
          </div>
        </section>
      </main>
      <AfricaFooter />
    </div>
  );
}