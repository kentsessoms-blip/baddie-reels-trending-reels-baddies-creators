import React from "react";
import { Search, X } from "lucide-react";

export default function VibesSearchBar({ search, onSearch }) {
  return <section className="vp-section px-4 pt-4" aria-label="Search BaddieVibes">
    <label className="relative mx-auto block w-full max-w-md">
      <span className="sr-only">Search creators, captions or hashtags</span>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
      <input type="search" value={search} onChange={(event) => onSearch(event.target.value)} maxLength={60} placeholder="Search creators, captions or #hashtags" aria-label="Search creators, captions or hashtags" className="min-h-11 w-full rounded-full border border-white/20 bg-black/40 py-2 pl-10 pr-10 text-sm text-white placeholder:text-white/50" />
      {search && <button type="button" onClick={() => onSearch("")} aria-label="Clear search" className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-white/60 hover:text-white"><X className="h-4 w-4" /></button>}
    </label>
  </section>;
}