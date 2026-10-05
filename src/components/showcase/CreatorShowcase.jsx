import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ShowcaseCreatorCard from './ShowcaseCreatorCard';
import ShowcaseNotice from './ShowcaseNotice';
import { useShowcaseFeed } from './useShowcaseFeed';

// The one reusable scrolling showcase. Every surface (homepage, region, country,
// city, college, future BaddestBaddie.com contract) renders this component with
// different query params — no surface has its own hard-coded creators.
//
// Motion rules:
//  - automatic drift only on devices that hover with a fine pointer, so touch
//    swiping is never fought by an animation
//  - pause on hover, on keyboard focus inside, and through the pause control
//  - prefers-reduced-motion: no animation at all, manual scrolling only
//  - the duplicated copy that makes the loop seamless is aria-hidden and its
//    links are not tab stops, so nothing is announced or focused twice
export default function CreatorShowcase({
  query,
  limit = 10,
  ariaLabel = 'BaddieLink creator showcase',
  note,
}) {
  const feed = useShowcaseFeed({ ...(query || {}), limit });
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [motionOk, setMotionOk] = useState(false);
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hover = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => {
      setMotionOk(!reduce.matches);
      setCanHover(hover.matches);
    };
    sync();
    reduce.addEventListener?.('change', sync);
    hover.addEventListener?.('change', sync);
    return () => {
      reduce.removeEventListener?.('change', sync);
      hover.removeEventListener?.('change', sync);
    };
  }, []);

  const loopItems = useMemo(() => feed.items.slice(0, 12), [feed.items]);
  const auto = motionOk && canHover && feed.status === 'ready' && loopItems.length >= 4;
  const paused = userPaused || hovered || focusWithin;
  const duration = Math.max(28, loopItems.length * 6.5);
  const copies = auto ? [0, 1] : [0];

  if (feed.status !== 'ready') {
    return (
      <ShowcaseNotice
        status={feed.status}
        error={feed.error}
        note={feed.data?.note}
        onRetry={feed.retry}
      />
    );
  }

  if (!loopItems.length) {
    return <ShowcaseNotice status="ready" note={note || feed.data?.note} />;
  }

  return (
    <div className="relative">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-white/55">
          {feed.data?.note || 'Real, approved BaddieLink members who switched discovery on.'}
        </p>
        {auto ? (
          <button
            type="button"
            onClick={() => setUserPaused((value) => !value)}
            aria-pressed={userPaused}
            className="inline-flex min-h-[36px] items-center gap-2 rounded-full border border-white/20 bg-black/40 px-3.5 text-[11px] font-semibold text-white transition-colors hover:border-[#ff27ad] hover:text-[#ff9ada] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff27ad]"
          >
            {userPaused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
            {userPaused ? 'Play scrolling' : 'Pause scrolling'}
          </button>
        ) : (
          <p className="text-[11px] text-white/40">
            {motionOk ? 'Swipe to browse' : 'Automatic scrolling is off on this device — swipe to browse'}
          </p>
        )}
      </div>

      {/* The rail is a focusable scroll region on purpose: keyboard users need
          to be able to scroll it, while the loop's duplicate copy stays out of
          the tab order. */}
      <div
        className="showcase-scroller"
        tabIndex={0}
        role="region"
        aria-label={`${ariaLabel}. Scroll or use the arrow keys to browse.`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocusWithin(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false);
        }}
      >
        <div
          className={`showcase-track ${auto ? 'showcase-track-animated' : ''} ${paused ? 'showcase-track-paused' : ''}`}
          style={auto ? { animationDuration: `${duration}s` } : undefined}
        >
          {copies.map((copy) => (
            <div key={copy} className="flex" aria-hidden={copy === 1 ? 'true' : undefined}>
              {loopItems.map((card) => (
                <div key={`${copy}-${card.id}`} className="showcase-item showcase-card-size">
                  <ShowcaseCreatorCard card={card} tabIndex={copy === 1 ? -1 : undefined} competition={feed.data?.competition} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {feed.hasMore ? (
        <div className="mt-4 flex justify-center">
          <Button
            onClick={feed.loadMore}
            disabled={feed.loadingMore}
            variant="outline"
            size="sm"
            className="rounded-full border-white/20 bg-transparent text-white hover:bg-white/10"
          >
            {feed.loadingMore ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : null}
            Load more Baddies
          </Button>
        </div>
      ) : null}
    </div>
  );
}