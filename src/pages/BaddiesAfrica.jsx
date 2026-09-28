import React from 'react';
import AfricaSEO from '@/components/africa/AfricaSEO';
import AfricaReferenceNav from '@/components/africa/AfricaReferenceNav';
import AfricaReferenceHero from '@/components/africa/AfricaReferenceHero';
import AfricaReferenceCountries from '@/components/africa/AfricaReferenceCountries';
import AfricaReferenceCreators from '@/components/africa/AfricaReferenceCreators';
import AfricaReferenceConnect from '@/components/africa/AfricaReferenceConnect';
import AfricaReferenceRegions from '@/components/africa/AfricaReferenceRegions';
import AfricaReferenceFooter from '@/components/africa/AfricaReferenceFooter';

export default function BaddiesAfrica() {
  return <div className="min-h-screen bg-africa-paper text-africa-ink font-sans">
    <AfricaSEO />
    <AfricaReferenceNav />
    <main>
      <AfricaReferenceHero />
      <AfricaReferenceCountries />
      <AfricaReferenceCreators />
      <AfricaReferenceConnect />
      <AfricaReferenceRegions />
    </main>
    <AfricaReferenceFooter />
  </div>;
}