import React from "react";
import { Link } from "react-router-dom";

const links = [
  ["Home", "/vibes"], ["Explore", "#explore"], ["Following", "/login?returnTo=%2Fvibes"],
  ["Top Creators", "#creators"], ["Categories", "#categories"],
];

export default function VibesHomeNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-vibes-paper/10 bg-vibes-surface/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6" aria-label="BaddieVibes">
        <Link to="/vibes" className="shrink-0 font-vibes-display text-xl font-bold text-vibes-paper">Baddie<span className="text-vibes-pink">Vibes</span><sup className="ml-0.5 text-[8px]">.tv</sup></Link>
        <div className="flex min-w-0 flex-1 items-center gap-4 overflow-x-auto whitespace-nowrap text-xs font-bold text-vibes-muted sm:justify-center sm:gap-6">
          {links.map(([label, target]) => target.startsWith("/") ? <Link key={label} to={target} className="hover:text-vibes-paper">{label}</Link> : <a key={label} href={target} className="hover:text-vibes-paper">{label}</a>)}
        </div>
        <div className="flex shrink-0 items-center gap-2 text-xs font-black">
          <Link to="/login?returnTo=%2Fvibes" className="hidden min-h-10 items-center px-3 text-vibes-paper sm:inline-flex">Login</Link>
          <Link to="/register?returnTo=%2Fvibes" className="inline-flex min-h-10 items-center rounded-full bg-vibes-pink px-4 text-vibes-surface">Sign Up</Link>
        </div>
      </nav>
    </header>
  );
}