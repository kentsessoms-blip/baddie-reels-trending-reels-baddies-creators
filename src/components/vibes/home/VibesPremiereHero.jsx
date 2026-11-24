import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, Play, X } from "lucide-react";
import { Image } from "@/components/ui/image";

const heroArt = "https://media.base44.com/images/public/6a43100d19920de86d298cb0/d0db072aa_generated_image.png";

export default function VibesPremiereHero({ onWatch, user }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const account = (path) => user ? path : `/login?returnTo=${encodeURIComponent(path)}`;
  const closeMenu = () => setMenuOpen(false);
  return <section className="vp-hero">
    <div className="vp-hero-visual">
      <Image src={heroArt} alt="Baddie Reels short video community" className="vp-hero-art" fittingType="fit" originWidth={1024} originHeight={1024} />
      <Image src={heroArt} alt="Baddie Reels creator holding a phone" className="vp-hero-mobile-art" fittingType="fill" originWidth={1024} originHeight={1024} focalPointY={0} />
      <div className="vp-hero-scrim" />
    </div>
    <header className="vp-nav">
      <button type="button" className="vp-menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen}>
        {menuOpen ? <X /> : <Menu />}
      </button>
      {menuOpen && <nav className="vp-menu" aria-label="Baddie Reels navigation">
        <Link to="/" onClick={closeMenu}>BaddieLink</Link><a href="#live-vibes" onClick={closeMenu}>Vibes</a><a href="https://baddieclubs.com" onClick={closeMenu}>BaddieClubs</a><Link to={account("/dashboard?tab=followers")} onClick={closeMenu}>Activity</Link><Link to={account("/dashboard?tab=profile")} onClick={closeMenu}>Profile</Link>
      </nav>}
    </header>
    <div className="vp-hero-copy">
      <h1>Your Vibe. Your Videos. Your World.</h1>
      <p>Watch the moments, meet the creators, and find your next vibe.</p>
      <button type="button" className="vp-cta" onClick={onWatch}><Play /><span>Watch Videos. Create Your Vibe. Get Discovered.</span></button>
    </div>
  </section>;
}