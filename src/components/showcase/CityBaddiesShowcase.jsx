import React, { useEffect, useState } from 'react';
import { Flame, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import ShowcaseCreatorCard from './ShowcaseCreatorCard';
import ShowcaseNotice from './ShowcaseNotice';
import { useShowcaseFeed } from './useShowcaseFeed';
import { COUNTRY_OPTIONS, countryOptionFor } from '@/lib/showcaseOptions';

// "Baddest Baddies in Your City 🔥" — the city is chosen by the member, never
// from device location, and it is remembered on this device only. Voting
// controls stay clearly closed until the real, authorized competition is open,
// so there is never an invented leaderboard.
const STORAGE_KEY = 'baddielink_showcase_city';

export default function CityBaddiesShowcase() {
  const [city, setCity] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [draftCity, setDraftCity] = useState('');
  const [draftCountry, setDraftCountry] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved?.city) {
        setCity(saved.city);
        setCountryCode(saved.countryCode || '');
        setDraftCity(saved.city);
        setDraftCountry(saved.countryCode || '');
      }
    } catch {
      // no saved city yet
    }
  }, []);

  const feed = useShowcaseFeed(
    city ? { scope: 'city', city, country_code: countryCode || undefined, limit: 12 } : { scope: 'featured', limit: 1 }
  );

  const viewingCity = !!city;
  const votingOpen = feed.data?.competition?.voting_open === true;

  const applyCity = (event) => {
    event.preventDefault();
    const next = draftCity.trim();
    if (!next) return;
    setCity(next);
    setCountryCode(draftCountry);
    setSubmitted(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ city: next, countryCode: draftCountry }));
    } catch {
      // private mode: the choice simply is not remembered
    }
  };

  return (
    <section id="your-city" className="border-b border-white/10 bg-[#0a070d] px-4 py-14 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-5 text-left">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-[#ff9ada]">
            <Flame className="h-3.5 w-3.5" aria-hidden="true" /> Baddest Baddie
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
            BADDEST BADDIES IN YOUR CITY 🔥
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-white/55">
            Pick your city to see who is representing it. We use the city you choose here — never your device location.
          </p>
        </div>

        <form onSubmit={applyCity} className="mb-6 flex flex-wrap items-end gap-3">
          <div className="min-w-[180px] flex-1">
            <Label htmlFor="showcase-country" className="text-[11px] uppercase tracking-wider text-white/60">Country</Label>
            <select
              id="showcase-country"
              value={draftCountry}
              onChange={(event) => setDraftCountry(event.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
            >
              <option value="">Choose a country</option>
              {COUNTRY_OPTIONS.map((option) => (
                <option key={option.code} value={option.code}>{option.name}</option>
              ))}
            </select>
          </div>
          <div className="min-w-[180px] flex-1">
            <Label htmlFor="showcase-city" className="text-[11px] uppercase tracking-wider text-white/60">City</Label>
            <Input
              id="showcase-city"
              value={draftCity}
              onChange={(event) => setDraftCity(event.target.value)}
              placeholder="e.g. Lagos, São Paulo, Atlanta"
              maxLength={80}
              className="mt-1.5 min-h-[44px] border-white/15 bg-white/[0.04] text-white"
            />
          </div>
          <Button type="submit" className="min-h-[44px] rounded-xl bg-[#ff27ad] font-bold text-white hover:bg-[#ff42ba]">
            Show my city
          </Button>
        </form>

        {!viewingCity ? (
          <ShowcaseNotice status="ready" note="Choose your city above to see the Baddies representing it." compact />
        ) : feed.status !== 'ready' ? (
          <ShowcaseNotice status={feed.status} error={feed.error} onRetry={feed.retry} />
        ) : !feed.items.length ? (
          <ShowcaseNotice status="ready" note={feed.data?.note || `No Baddies in ${city} have opted into discovery yet.`} />
        ) : (
          <>
            <p className="mb-3 text-xs text-white/50">
              {submitted ? `Showing Baddies in ${city}${countryCode ? `, ${countryOptionFor(countryCode)?.name || countryCode}` : ''}.` : feed.data?.note}
            </p>
            <ul className="showcase-scroller list-none">
              {feed.items.map((card) => (
                <li key={card.id} className="showcase-item showcase-card-size">
                  <div className="flex h-full flex-col gap-2">
                    <ShowcaseCreatorCard card={card} rank={card.votes?.rank || null} competition={feed.data?.competition} />
                    <button
                      type="button"
                      disabled={!votingOpen}
                      aria-disabled={!votingOpen}
                      aria-describedby={`vote-state-${card.id}`}
                      className={`min-h-[40px] rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors ${votingOpen ? 'bg-[#ff27ad] text-white hover:bg-[#ff42ba]' : 'cursor-not-allowed border border-white/15 bg-white/[0.03] text-white/45'}`}
                    >
                      {votingOpen ? `Vote for ${card.display_name || card.username}` : 'Vote · closed'}
                    </button>
                    <p id={`vote-state-${card.id}`} className="flex items-start gap-1.5 text-[10px] leading-snug text-white/45">
                      <Lock className="mt-[1px] h-3 w-3 shrink-0" aria-hidden="true" />
                      Voting opens when the authorized competition is live. Entry and voting will be free and 18+.
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}