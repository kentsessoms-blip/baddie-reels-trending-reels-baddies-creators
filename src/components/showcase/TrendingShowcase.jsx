import React from 'react';
import { TrendingUp } from 'lucide-react';
import ShowcaseCreatorCard from './ShowcaseCreatorCard';
import ShowcaseNotice from './ShowcaseNotice';
import { useTrendingFeed } from './useShowcaseFeed';

// "Trending on BaddieLink" — not follower count alone. The server ranks recent
// first-party signals (profile views, new follows, link taps, valid Baddie
// Votes) inside a bounded window and labels why each Baddie is listed. It
// reports honestly when there is not enough data, and never exposes raw
// analytics or private numbers.
export default function TrendingShowcase() {
  const feed = useTrendingFeed({ limit: 8 });

  return (
    <section id="trending" className="border-b border-white/10 bg-[#080608] px-4 py-14 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-2 text-left">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-[#ff9ada]">
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" /> Right now
          </p>
          <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
            TRENDING ON BADDIELINK
          </h2>
          <p className="max-w-2xl text-sm text-white/55">
            {feed.data?.note || 'Ranked from recent BaddieLink activity — profile views, new follows, link taps and Baddie Votes. Updated automatically.'}
          </p>
        </div>

        {feed.status === 'ready' && feed.items.length ? (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
            {feed.items.map((card) => (
              <ShowcaseCreatorCard
                key={card.id}
                card={card}
                trendingReasons={card.trending?.reasons}
                rank={card.votes?.rank || null}
                competition={feed.data?.competition}
              />
            ))}
          </div>
        ) : (
          <ShowcaseNotice status={feed.status} note={feed.data?.note} error={feed.error} onRetry={feed.retry} />
        )}
      </div>
    </section>
  );
}