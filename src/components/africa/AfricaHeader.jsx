import React from 'react';
import { Link } from 'react-router-dom';

export default function AfricaHeader() {
  return (
    <header className="relative z-20 border-b border-africa-gold/20 bg-africa-surface text-africa-cream">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link to="/africa" className="font-serif text-xl font-bold tracking-tight sm:text-2xl" aria-label="Baddie.Africa home">Baddie<span className="text-africa-gold">.Africa</span></Link>
        <nav className="flex items-center gap-4 text-xs font-semibold sm:gap-7 sm:text-sm" aria-label="Africa navigation">
          <a href="#explore" className="hidden hover:text-africa-gold sm:inline">Explore</a>
          <Link to="/login" className="hover:text-africa-gold">Log in</Link>
          <Link to="/register" className="rounded-full bg-africa-gold px-4 py-2.5 text-africa-surface transition hover:opacity-90 sm:px-6">Join now</Link>
        </nav>
      </div>
    </header>
  );
}