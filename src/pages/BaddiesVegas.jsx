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
        <p>Make them blush. Make them curious. Then give them somewhere to follow through. Your socials, content and business, wrapped in one irresistible profile — share by link, QR or NFC. The night ends. The temptation doesn’t.</p>
        <div className="vg-connection-actions"><Link to="/register" className="vg-button">Create Free Profile</Link><Link to="/pricing" className="vg-button vg-button-outline">See pricing</Link></div>
      </section>
    </main>
    <footer className="vg-footer"><Link to="/" className="vg-footer-brand">Baddies Vegas · Sinfully yours.</Link><div><Link to="/privacy-policy">Privacy, please</Link><Link to="/terms-of-use">Rules of the night</Link></div></footer>
  </div>;
}