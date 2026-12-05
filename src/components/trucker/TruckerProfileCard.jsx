import React from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, MapPin, User } from 'lucide-react';
import { Image } from '@/components/ui/image';

// One discoverable BaddieTrucker, straight from the server-sanitized showcase
// projection: only members who opted into discovery (and the trucking community)
// and were approved are ever in this list. The card opens the canonical creator
// profile, which carries the same member's BaddieLink and BaddieTap identity.
export default function TruckerProfileCard({ card }) {
  const name = card.display_name || card.username;
  const place = [card.city, card.country].filter(Boolean).join(', ');
  return (
    <Link
      to={`/profile/${encodeURIComponent(card.username)}`}
      className="btr-profile-card"
      aria-label={`Open ${name}'s BaddieTrucker profile`}
    >
      <span className="btr-profile-photo">
        {card.photo_url ? (
          <Image src={card.photo_url} alt={`${name} on BaddieTrucker`} className="h-full w-full" />
        ) : (
          <span className="btr-profile-fallback"><User size={30} aria-hidden="true" /></span>
        )}
      </span>
      <span className="btr-profile-body">
        <span className="btr-profile-name">
          <span>{name}</span>
          {card.verified && <BadgeCheck size={15} aria-label="Verified member" />}
        </span>
        <span className="btr-profile-handle">@{card.username}</span>
        {place && (
          <span className="btr-profile-place">
            <MapPin size={12} aria-hidden="true" /><span>{place}</span>
          </span>
        )}
      </span>
    </Link>
  );
}