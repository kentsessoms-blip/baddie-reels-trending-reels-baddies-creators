import React from 'react';
import LandingSignupButton from '@/components/LandingSignupButton';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import AfricaCountrySEO from '@/components/africa/AfricaCountrySEO';
import AfricaReferenceNav from '@/components/africa/AfricaReferenceNav';
import AfricaRegions from '@/components/africa/AfricaRegions';
import AfricaReferenceConnect from '@/components/africa/AfricaReferenceConnect';
import AfricaReferenceRegions from '@/components/africa/AfricaReferenceRegions';
import AfricaReferenceFooter from '@/components/africa/AfricaReferenceFooter';
import AfricaCountryConnectHero from '@/components/africa/AfricaCountryConnectHero';
import AfricaCountryConnectCity from '@/components/africa/AfricaCountryConnectCity';
import { countryConnectContent } from '@/components/africa/countryConnectContent';
import CountryShowcaseSection from '@/components/showcase/CountryShowcaseSection';
import MobileNav from '@/components/nav/MobileNav';

export default function AfricaCountry({ country }) {
  const content = countryConnectContent[country.slug];
  if (content) return <div className="min-h-screen bg-africa-paper text-africa-ink font-sans">
    <AfricaCountrySEO country={country} />
    <AfricaReferenceNav />
    <main>
      <AfricaCountryConnectHero country={country} content={content} />
      <AfricaCountryConnectCity country={country} content={content} />
      <CountryShowcaseSection countryName={country.name} />
      <AfricaReferenceConnect />
      <AfricaReferenceRegions />
    </main>
    <AfricaReferenceFooter />
  </div>;
  return <div className="min-h-screen bg-[#070508] text-white font-sans">
    <AfricaCountrySEO country={country} />
    <header className="border-b border-white/10 bg-[#0a070c] px-4 sm:px-8 py-4">
      <nav aria-label="Country navigation" className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <Link to="/africa" className="font-serif text-2xl font-bold">Baddie<span className="italic text-[#ff27ad]">Link</span> <span className="text-sm font-sans font-medium">Africa 🌍</span></Link>
        <div className="flex flex-wrap items-center gap-4 text-sm"><Link to="/africa#regions" className="hover:text-[#ff80cc]">All countries</Link><Link to="/pricing" className="hover:text-[#ff80cc]">View pricing</Link><LandingSignupButton /><MobileNav /></div>
      </nav>
    </header>
    <main>
      <section className="relative overflow-hidden min-h-[540px] flex items-center">
        <div className="absolute inset-0"><Image src={country.image} alt={`Editorial portrait for ${country.name}`} className={['ghana', 'tanzania', 'uganda'].includes(country.slug) ? 'w-full h-full object-cover brightness-125' : 'w-full h-full object-cover'} /><div className={['ghana', 'tanzania', 'uganda'].includes(country.slug) ? 'absolute inset-0 bg-gradient-to-r from-[#070508]/90 via-[#070508]/25 to-transparent' : 'absolute inset-0 bg-gradient-to-r from-[#070508] via-[#070508]/85 to-[#070508]/30'} /></div>
        <div className="relative max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-20">
          <p className="text-[#ff80cc] uppercase text-xs font-bold tracking-[0.25em]">{country.flag} {country.region}</p>
          <h1 className="font-serif text-5xl sm:text-7xl font-bold mt-4 max-w-2xl">BaddieLink <span className="italic text-[#ff27ad]">{country.name}</span> Edition</h1>
          <p className="text-xl sm:text-2xl mt-6 max-w-xl">Share. Connect. Follow. Level up.</p>
          <p className="text-[#d1c7cf] mt-4 max-w-xl">From {country.city} to communities across {country.name}, bring your links, content and audience together in one creator profile.</p>
          <div className="flex flex-wrap gap-3 mt-8"><Link to="/register" className="rounded-full bg-[#ff27ad] px-7 py-3 font-bold hover:bg-[#ff42ba]">Create Free Profile</Link><Link to="/pricing" className="rounded-full border border-white/30 px-7 py-3 font-bold hover:bg-white/10">View pricing</Link></div>
        </div>
      </section>
      <CountryShowcaseSection countryName={country.name} />
      <AfricaRegions />
    </main>
    <footer className="border-t border-white/10 px-4 sm:px-8 py-8 text-sm text-[#b8aeb7] flex flex-wrap gap-5 justify-between"><Link to="/africa" className="hover:text-white">← BaddieLink Africa</Link><div className="flex gap-5"><Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link><Link to="/terms-of-use" className="hover:text-white">Terms of Use</Link></div></footer>
  </div>;
}