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
        <p className="vg-kicker">Don’t leave them with just a dirty thought</p>
        <h2>Be their favorite<br /><em>bad influence.</em></h2>
        <p>Goodnight is too polite. Give them your BaddieLink instead. Your socials, content and business in one profile, shared by link, QR or NFC. One tap. A little curiosity. Plenty of reasons to slide into your DMs. The lights come on. Your charm stays wicked.</p>
        <div className="vg-connection-actions"><Link to="/register" className="vg-button">Create Free Profile</Link><Link to="/pricing" className="vg-button vg-button-outline">See pricing</Link></div>
      </section>
    </main>
    <footer className="vg-footer"><Link to="/" className="vg-footer-brand">Baddies Vegas · Sweet face. Wicked streak.</Link><div><Link to="/privacy-policy">Privacy, please</Link><Link to="/terms-of-use">Rules of the night</Link></div></footer>
  </div>;
}