import React from 'react';
import { Link } from 'react-router-dom';
import VegasSEO from '@/components/vegas/VegasSEO';
import VegasExplore from '@/components/vegas/VegasExplore';
import VegasHero from '@/components/vegas/VegasHero';
import VegasPhone from '@/components/vegas/VegasPhone';

export default function BaddiesVegas() {
  return <div className="vg-page">
    <VegasSEO />
    <header className="vg-header">
      <nav aria-label="Vegas navigation" className="vg-nav">
        <Link to="/" className="vg-brand">Baddie<em>Tap</em></Link>
        <div className="vg-nav-links"><a href="#explore">Explore Vegas</a><Link to="/pricing">Pricing</Link><Link to="/register" className="vg-button">Create Free Profile</Link></div>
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
        <p className="vg-kicker">The Vegas connection</p>
        <h2>Your people. Your page. <em>One tap away.</em></h2>
        <p>Bring your socials, content and business together in one profile. Share it by link, QR or NFC card wherever you go in Las Vegas.</p>
        <div className="vg-connection-actions"><Link to="/register" className="vg-button">Create Free Profile</Link><Link to="/pricing" className="vg-button vg-button-outline">See pricing</Link></div>
      </section>
    </main>
    <footer className="vg-footer"><Link to="/" className="vg-footer-brand">Baddies Vegas</Link><div><Link to="/privacy-policy">Privacy Policy</Link><Link to="/terms-of-use">Terms of Use</Link></div></footer>
  </div>;
}