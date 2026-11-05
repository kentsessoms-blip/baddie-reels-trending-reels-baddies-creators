import React from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, MapPin, User } from "lucide-react";
import { Image } from "@/components/ui/image";

// One discoverable member BaddiePage. Everything shown here comes from the
// server-sanitized showcase projection: only members who opted into discovery
// and were approved are ever present, and only the public promotional fields
// are used. The link is the stable member-specific BaddiePage route.
export default function PublicBaddiePageCard({ card }) {
  const name = card.display_name || card.username;
  const place = [card.city, card.country].filter(Boolean).join(", ");
  return (
    <Link
      to={`/page/${encodeURIComponent(card.username)}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-bl-ivory/10 bg-bl-panel transition hover:-translate-y-1 hover:border-bl-pink/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bl-pink"
      aria-label={`Open ${name}'s BaddiePage`}
    >
      <span className="relative block aspect-[4/5] w-full overflow-hidden bg-bl-ink">
        {card.photo_url ? (
          <Image src={card.photo_url} alt={`${name} on BaddieLink`} className="h-full w-full" />
        ) : (
          <span className="grid h-full w-full place-items-center text-bl-ivory/30">
            <User className="h-8 w-8" aria-hidden="true" />
          </span>
        )}
      </span>
      <span className="flex flex-col gap-1 p-3">
        <span className="flex items-center gap-1.5 text-sm font-bold text-bl-ivory">
          <span className="truncate">{name}</span>
          {card.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-bl-pink" aria-label="Verified member" />}
        </span>
        <span className="truncate text-xs text-bl-ivory/55">@{card.username}</span>
        {place && (
          <span className="flex items-center gap-1 text-[11px] text-bl-ivory/50">
            <MapPin className="h-3 w-3 shrink-0 text-bl-pink" aria-hidden="true" />
            <span className="truncate">{place}</span>
          </span>
        )}
      </span>
    </Link>
  );
}