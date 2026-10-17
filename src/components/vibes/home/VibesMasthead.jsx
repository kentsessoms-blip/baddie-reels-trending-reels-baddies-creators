import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, Plus, X } from "lucide-react";

export default function VibesMasthead({ user, onCreate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const account = (path) => user ? path : `/login?returnTo=${encodeURIComponent(path)}`;
  const closeMenu = () => setMenuOpen(false);
  return <header className="vp-masthead">
    <Link to="/vibes" className="vp-masthead-logo" aria-label="BaddieVibes home">Baddie<span className="vp-masthead-accent">Vibes</span><span className="vp-masthead-tv">.tv</span></Link>
    <nav className="vp-masthead-nav" aria-label="BaddieVibes navigation">
      <Link to="/vibes" className="vp-masthead-link vp-masthead-active">Vibes</Link>
      <Link to="/vibes/welcome" className="vp-masthead-link">Welcome</Link>
      <Link to="/" className="vp-masthead-link">BaddieLink</Link>
      <a href="https://baddieclubs.com" className="vp-masthead-link" target="_blank" rel="noreferrer">BaddieClubs</a>
    </nav>
    <div className="vp-masthead-actions">
      {user ? <button type="button" className="vp-cta vp-masthead-cta" onClick={onCreate}><Plus />Create a vibe</button> : <Link to={account("/dashboard")} className="vp-cta vp-masthead-cta">Sign in</Link>}
    </div>
    <button type="button" className="vp-masthead-toggle" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen}>{menuOpen ? <X /> : <Menu />}</button>
    {menuOpen && <nav className="vp-masthead-mobile" aria-label="BaddieVibes mobile navigation">
      <Link to="/vibes" onClick={closeMenu} className="vp-masthead-mobile-link vp-masthead-active">Vibes</Link>
      <Link to="/vibes/welcome" onClick={closeMenu} className="vp-masthead-mobile-link">Welcome</Link>
      <Link to="/" onClick={closeMenu} className="vp-masthead-mobile-link">BaddieLink</Link>
      <a href="https://baddieclubs.com" onClick={closeMenu} className="vp-masthead-mobile-link" target="_blank" rel="noreferrer">BaddieClubs</a>
      <Link to="/terms-of-use" onClick={closeMenu} className="vp-masthead-mobile-link">Terms of Use</Link>
      <Link to="/privacy-policy" onClick={closeMenu} className="vp-masthead-mobile-link">Privacy Policy</Link>
      {user ? <button type="button" className="vp-cta" onClick={() => { closeMenu(); onCreate(); }}><Plus />Create a vibe</button> : <Link to={account("/dashboard")} className="vp-cta" onClick={closeMenu}>Sign in</Link>}
    </nav>}
  </header>;
}