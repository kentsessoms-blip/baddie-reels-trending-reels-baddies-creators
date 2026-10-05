import React from 'react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import { BadgeCheck, Crown, Heart, MapPin, Trophy, Users } from 'lucide-react';
import { audienceLine, formatCount, formatVotes, freshnessLabel, SHOWCASE_CATEGORY_LABELS, flagFor } from '@/lib/showcaseOptions';

// One premium creator card. The photo and name link to the member's canonical
// internal BaddieLink profile; the ENTER BADDEST BADDIE button is a separate
// external link so the two destinations never collide and the card has no
// nested interactive elements.
export default function ShowcaseCreatorCard({ card, trendingReasons, tabIndex, rank, competition }) {
  const audience = audienceLine(card.audience);
  const votes = card.votes ? formatVotes(card.votes.total) : null;
  const baddielinkFollowers = formatCount(card.baddielink_followers);
  const place = [card.city, card.country].filter(Boolean).join(', ');
  const href = card.profile_url || `/${card.username}`;
  const entryOpen = competition?.competition_entry_enabled === true && !!competition?.baddestbaddie_url;
  const contestUrl = competition?.baddestbaddie_url || 'https://baddestbaddie.com';
  const closedLabel = competition?.competition_state === 'closed' ? 'Entry not open yet' : 'Opening soon';

  return (
    <article
      data-testid="showcase-card"
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#100b12] shadow-[0_18px_40px_rgba(0,0,0,0.55)] transition-transform duration-300 hover:-translate-y-1 hover:border-[#ff27ad]/50"
    >
      <Link
        to={href}
        tabIndex={tabIndex}
        aria-label={`View ${card.display_name || card.username}'s BaddieLink profile`}
        className="relative block aspect-[3/4] w-full overflow-hidden bg-[#0b0710] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff27ad] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070508]"
      >
        {card.photo_url ? (
          <Image
            src={card.photo_url}
            alt={`${card.display_name || card.username} on BaddieLink`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-white/30">
            <Users className="h-7 w-7" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />

        {rank ? (
          <span className="absolute left-3 top-3 rounded-full border border-[#ffd166]/40 bg-black/70 px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#ffd166]">
            #{rank}
          </span>
        ) : null}

        <div className="absolute inset-x-3 bottom-3 text-left">
          <p className="flex items-center gap-1.5 text-sm font-bold leading-tight text-white">
            <span className="truncate">{card.display_name || card.username}</span>
            {card.verified ? (
              <BadgeCheck className="h-4 w-4 shrink-0 text-[#ff27ad]" aria-label="Verified BaddieLink member" />
            ) : null}
          </p>
          <p className="truncate text-[11px] text-[#ff9ada]">@{card.username}</p>
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-3.5">
        {place ? (
          <p className="flex items-center gap-1.5 text-[11px] text-[#cfc4cd]">
            <MapPin className="h-3 w-3 shrink-0 text-[#ff27ad]" aria-hidden="true" />
            <span className="truncate">
              {flagFor(card.country_code)} {place}
            </span>
          </p>
        ) : card.country_code ? (
          <p className="flex items-center gap-1.5 text-[11px] text-[#cfc4cd]">
            <MapPin className="h-3 w-3 shrink-0 text-[#ff27ad]" aria-hidden="true" />
            <span className="truncate">
              {flagFor(card.country_code)} {card.country}
            </span>
          </p>
        ) : null}

        {card.categories?.length ? (
          <div className="flex flex-wrap gap-1.5">
            {card.categories.slice(0, 2).map((category) => (
              <span key={category} className="rounded-full border border-white/12 bg-white/[0.06] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#e6dbe3]">
                {SHOWCASE_CATEGORY_LABELS[category] || category}
              </span>
            ))}
          </div>
        ) : null}

        <div className="mt-auto space-y-1.5">
          {baddielinkFollowers ? (
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
              <Users className="h-3 w-3 shrink-0 text-[#ff27ad]" aria-hidden="true" />
              <span className="truncate">{baddielinkFollowers} BaddieLink followers</span>
            </p>
          ) : null}

          {audience ? (
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
              <Users className="h-3 w-3 shrink-0 text-[#ff27ad]" aria-hidden="true" />
              <span className="truncate">{audience}</span>
            </p>
          ) : null}

          {votes ? (
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#ffd166]">
              <Heart className="h-3 w-3 shrink-0" aria-hidden="true" />
              {votes}
            </p>
          ) : null}

          {audience && card.audience?.updated_at ? (
            <p className="text-[9px] uppercase tracking-wider text-white/40">{freshnessLabel(card.audience.updated_at)}</p>
          ) : null}

          {trendingReasons?.length ? (
            <p className="flex items-center gap-1.5 text-[10px] font-medium text-[#ff9ada]">
              <Crown className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{trendingReasons.join(' · ')}</span>
            </p>
          ) : null}
        </div>

        {entryOpen ? (
          <a
            href={contestUrl}
            target="_blank"
            rel="noreferrer"
            tabIndex={tabIndex}
            className="mt-2 inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#ff27ad] px-3 text-[11px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#ff42ba] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff27ad] focus-visible:ring-offset-2 focus-visible:ring-offset-[#100b12]"
          >
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            Enter Baddest Baddie
          </a>
        ) : (
          <div
            className="mt-2 inline-flex min-h-[40px] flex-col items-center justify-center rounded-full border border-dashed border-[#ff27ad]/40 px-3 text-center"
            aria-label="Baddest Baddie entry not open yet"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#ff9ada]">Enter Baddest Baddie</span>
            <span className="text-[8px] uppercase tracking-wider text-white/40">{closedLabel}</span>
          </div>
        )}
      </div>
    </article>
  );
}