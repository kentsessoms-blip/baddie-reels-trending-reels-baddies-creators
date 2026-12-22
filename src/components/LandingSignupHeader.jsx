import React from 'react';
import LandingSignupButton from '@/components/LandingSignupButton';
import MobileNav from '@/components/nav/MobileNav';
import BaddieBrand from '@/components/brand/BaddieBrand';

// Shared header for the marketing landing pages: the same Baddie lockup and
// the same bar treatment as every other page.
export default function LandingSignupHeader() {
  return (
    <header className="baddie-topbar">
      <nav aria-label="Landing page navigation" className="baddie-topbar-inner flex-wrap text-vegas-cream">
        <BaddieBrand to="/" suffix="Tap" />
        <LandingSignupButton />
        <MobileNav />
      </nav>
    </header>
  );
}