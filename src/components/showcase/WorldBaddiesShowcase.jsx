import React, { useState } from 'react';
import { Globe2 } from 'lucide-react';
import CreatorShowcase from './CreatorShowcase';
import { REGION_LABELS, REGION_OPTIONS } from '@/lib/showcaseOptions';

// "Baddest Baddies Around the World" — the same approved, opted-in data system
// with a regional grouping filter. Region membership is grouped server-side on
// explicit grouping keys (a country can belong to more than one region), never
// guessed from a bio.
export default function WorldBaddiesShowcase() {
  const [region, setRegion] = useState('');

  return (
    <section id="around-the-world" className="border-b border-white/10 bg-[#070508] px-4 py-14 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-5 text-left">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-[#ff9ada]">
            <Globe2 className="h-3.5 w-3.5" aria-hidden="true" /> Worldwide
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
            BADDEST BADDIES AROUND THE WORLD
          </h2>
        </div>

        <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter Baddies by region">
          <button
            type="button"
            onClick={() => setRegion('')}
            aria-pressed={region === ''}
            className={`min-h-[38px] rounded-full border px-4 text-xs font-semibold transition-colors ${region === '' ? 'border-[#ff27ad] bg-[#ff27ad] text-white' : 'border-white/20 bg-transparent text-white/70 hover:border-[#ff27ad]/60 hover:text-white'}`}
          >
            Featured worldwide
          </button>
          {REGION_OPTIONS.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setRegion(option.key)}
              aria-pressed={region === option.key}
              className={`min-h-[38px] rounded-full border px-4 text-xs font-semibold transition-colors ${region === option.key ? 'border-[#ff27ad] bg-[#ff27ad] text-white' : 'border-white/20 bg-transparent text-white/70 hover:border-[#ff27ad]/60 hover:text-white'}`}
            >
              {REGION_LABELS[option.key]}
            </button>
          ))}
        </div>

        <CreatorShowcase
          key={region || 'featured'}
          query={region ? { scope: 'region', region, region_label: REGION_LABELS[region] } : { scope: 'featured' }}
          limit={10}
          ariaLabel={`Baddest Baddies around the world${region ? ` in ${REGION_LABELS[region]}` : ''}`}
          note={region ? `No Baddies from ${REGION_LABELS[region]} have opted into discovery yet.` : undefined}
        />
      </div>
    </section>
  );
}