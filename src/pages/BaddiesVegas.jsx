import React from 'react';
import LandingSignupButton from '@/components/LandingSignupButton';
import { Link } from 'react-router-dom';
import VegasSEO from '@/components/vegas/VegasSEO';
import VegasExplore from '@/components/vegas/VegasExplore';
import VegasHero from '@/components/vegas/VegasHero';
import VegasPhone from '@/components/vegas/VegasPhone';
import MobileNav from '@/components/nav/MobileNav';
import BaddieBrand from '@/components/brand/BaddieBrand';

export default function BaddiesVegas() {
  return <div className="vg-page">
    <VegasSEO />
    <header className="vg-header">
      <nav aria-label="Vegas navigation" className="vg-nav">
        <BaddieBrand to="/" suffix="Tap" />
        <div className="vg-nav-links"><a href="#explore">Explore Vegas</a><Link to="/pricing">Pricing</Link><LandingSignupButton /><MobileNav /></div>
      </nav>
    </header>
    <main>
      <section aria-label="Baddies Vegas" className="vg-intro">
        <VegasHero />
        <div className="vg-hero-actions">
          <Link to="/register" className="vg-button">Create Free Profile</Link>
          <Link to="/order" className="vg-button vg-button-outline">Get Your BaddieCard</Link>
        </div>
        <VegasPhone />
      </section>
      <VegasExplore />
      <section className="vg-connection">
        <p className="vg-kicker">For the “you still up?” crowd</p>
        <h2>Last call.<br /><em>First bad thought.</em></h2>
        <p>Don’t give them a fake number. Give them a real obsession. Your BaddieLink puts your socials, content and business in one place — share it by link, QR or NFC. Let them lurk. Let them follow. Let them wonder how much trouble that pretty face comes with. Vegas can keep the night. You keep the attention.</p>
        <div className="vg-connection-actions"><Link to="/register" className="vg-button">Create Free Profile</Link><Link to="/pricing" className="vg-button vg-button-outline">See pricing</Link></div>
      </section>
    </main>
    <footer className="vg-footer"><Link to="/" className="vg-footer-brand">BaddieLink Vegas · Shamelessly yours.</Link><div><Link to="/privacy-policy">Privacy, please</Link><Link to="/terms-of-use">Rules of the night</Link></div></footer>
  </div>;
}