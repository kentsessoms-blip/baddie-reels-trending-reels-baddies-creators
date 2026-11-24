import React from "react";
import { Search, X } from "lucide-react";

export default function VibesSearchBar({ search, onSearch, id = 'vibes-search' }) {
  return <section id={id} className="vp-section px-4 py-4 text-vibes-paper" aria-label="Search Baddie Reels">
    <h2 className="mx-auto mb-2 w-full max-w-md text-sm font-semibold">Search Baddie Reels</h2>
    <label className="relative mx-auto block w-full max-w-md">
      <span className="sr-only">Search creators, captions or hashtags</span>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-vibes-paper/60" />
      <input type="search" value={search} onChange={(event) => onSearch(event.target.value)} maxLength={60} placeholder="Search creators, captions or #hashtags" aria-label="Search creators, captions or hashtags" className="min-h-11 w-full rounded-full border border-vibes-paper/30 bg-vibes-panel py-2 pl-10 pr-12 text-sm text-vibes-paper placeholder:text-vibes-paper/60 focus:outline-none focus:ring-2 focus:ring-vibes-pink" />
      {search && <button type="button" onClick={() => onSearch("")} aria-label="Clear search" className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-vibes-paper/70 hover:text-vibes-paper"><X className="h-4 w-4" /></button>}
    </label>
  </section>;
}