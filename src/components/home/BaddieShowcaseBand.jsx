import React from 'react';
import { Link } from 'react-router-dom';
import CreatorShowcase from '@/components/showcase/CreatorShowcase';

// Homepage band: the exact requested headline, supporting line and CTA, then the
// dynamic scrolling showcase. Nothing here is hard-coded — the rail reads
// approved, explicitly opted-in members from the database and states plainly
// when there are none yet.
export default function BaddieShowcaseBand() {
  return (
    <section id="baddies" className="border-y border-white/10 bg-[#070508] px-4 py-14 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl text-left">
            <h2 className="text-3xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-4xl md:text-5xl">
              BADDIES ARE BUILDING THEIR BRAND WITH BADDIELINK
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#cfc4cd] sm:text-base">
              Creators. Entrepreneurs. Influencers. Artists. Professionals. One link for everything you do.
            </p>
          </div>
          <Link
            to="/register"
            className="inline-flex min-h-[52px] shrink-0 items-center justify-center rounded-full bg-[#ff27ad] px-8 text-sm font-bold text-white shadow-[0_10px_30px_rgba(255,39,173,0.35)] transition-colors hover:bg-[#ff42ba]"
          >
            Create Your BaddieLink — Free
          </Link>
        </div>

        <div className="mt-9">
          <CreatorShowcase query={{ scope: 'featured' }} limit={10} ariaLabel="Scrolling BaddieLink creator showcase" />
        </div>
      </div>
    </section>
  );
}