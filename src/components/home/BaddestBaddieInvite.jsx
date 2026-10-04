import React from 'react';
import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import { useShowcaseFeed } from '@/components/showcase/useShowcaseFeed';

// The immediate follow-up invitation that sits right after the scrolling
// showcase. The external competition destination is only ever linked once the
// owner has verified it is operational (competition_entry_enabled); until then
// this is a clearly marked coming-soon state — never a broken or fake entry.
export default function BaddestBaddieInvite() {
  const feed = useShowcaseFeed({ scope: 'featured', limit: 1 });
  const competition = feed.data?.competition || {};
  const entryOpen = competition.competition_entry_enabled === true && !!competition.baddestbaddie_url;

  return (
    <section className="border-b border-white/10 bg-gradient-to-r from-[#240a1b] via-[#150611] to-[#0c040a] px-4 py-12 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-3xl text-left">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-[#ff9ada]">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" /> Baddest Baddie
          </p>
          <h2 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl md:text-4xl">
            THINK YOU’RE THE BADDEST BADDIE IN YOUR CITY?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#d4c8d2] sm:text-base">
            Create your BaddieLink. Represent your city. Build your following. Get votes. Get discovered.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
          {entryOpen ? (
            <a
              href={competition.baddestbaddie_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-[#ff27ad] px-7 text-sm font-bold text-white transition-colors hover:bg-[#ff42ba]"
            >
              ENTER BADDEST BADDIE
            </a>
          ) : (
            <div className="inline-flex min-h-[52px] flex-col items-center justify-center rounded-full border border-dashed border-[#ff27ad]/50 px-7 text-center">
              <span className="text-sm font-bold text-[#ff9ada]">ENTER BADDEST BADDIE</span>
              <span className="text-[10px] uppercase tracking-wider text-white/50">
                {competition.competition_state === 'closed' ? 'Entry not open yet' : 'Opening soon'}
              </span>
            </div>
          )}
          <Link
            to="/register"
            className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-white/25 bg-white/5 px-7 text-sm font-bold text-white transition-colors hover:bg-white/10"
          >
            CREATE MY BADDIELINK
          </Link>
        </div>
      </div>

      {!entryOpen ? (
        <p className="mx-auto mt-5 max-w-7xl text-left text-[11px] text-white/45">
          Competition entry opens once terms, eligibility, dates and moderation are finalised. Entry and voting will be free
          and 18+, paid memberships never buy ranking, and a full age check is required — a checkbox alone does not count.
        </p>
      ) : null}
    </section>
  );
}