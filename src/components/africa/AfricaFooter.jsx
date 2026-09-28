import React from 'react';
import { Link } from 'react-router-dom';

export default function AfricaFooter() {
  return (
    <footer className="border-t border-africa-gold/20 bg-africa-surface px-5 py-9 text-africa-muted sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 sm:flex-row sm:items-center">
        <div><Link to="/africa" className="font-serif text-xl font-bold text-africa-cream">Baddie<span className="text-africa-gold">.Africa</span></Link><p className="mt-1 text-xs">Baddies Africa · A home for your digital identity.</p></div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 text-xs" aria-label="Footer navigation">
          <Link to="/" className="hover:text-africa-gold">Global home</Link>
          <Link to="/europe" className="hover:text-africa-gold">Europe</Link>
          <Link to="/pricing" className="hover:text-africa-gold">Pricing</Link>
          <Link to="/privacy-policy" className="hover:text-africa-gold">Privacy</Link>
          <Link to="/terms-of-use" className="hover:text-africa-gold">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}