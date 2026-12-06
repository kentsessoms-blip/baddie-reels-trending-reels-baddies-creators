import React from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, MapPin, User } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useShowcaseFeed } from "@/components/showcase/useShowcaseFeed";

// One real member, straight from the server-sanitized showcase projection. Only
// opted-in, approved members are ever here, and nothing is counted or invented:
// no followers, views or testimonials.
function CreatorCard({ card }) {
  const name = card.display_name || card.username;
  const place = [card.city, card.country].filter(Boolean).join(", ");
  return (
    <Link
      to={`/profile/${encodeURIComponent(card.username)}`}
      className="blh-creator"
      aria-label={`Open ${name}'s BaddieLink profile`}
    >
      <span className="blh-creator-photo">
        {card.photo_url ? (
          <Image src={card.photo_url} alt={`${name} on BaddieLink`} className="h-full w-full" />
        ) : (
          <span className="blh-creator-fallback"><User size={30} aria-hidden="true" /></span>
        )}
      </span>
      <span className="blh-creator-body">
        <span className="blh-creator-name">
          <span>{name}</span>
          {card.verified && <BadgeCheck size={15} aria-label="Verified member" />}
        </span>
        <span className="blh-creator-handle">@{card.username}</span>
        {place && (
          <span className="blh-creator-place"><MapPin size={12} aria-hidden="true" /><span>{place}</span></span>
        )}
        <span className="blh-creator-open">Open profile →</span>
      </span>
    </Link>
  );
}

// Creator preview section. Real data only: the same public feed the rest of the
// network reads, with an intentional empty state when nobody has opted in yet.
export default function HomeCreators() {
  const { data, items, status, retry } = useShowcaseFeed({ scope: "featured", limit: 3 });
  const paused = data?.state === "disabled";

  return (
    <section className="blh-section" id="creators" aria-labelledby="blh-creators-title">
      <div className="blh-shell">
        <header className="blh-section-head">
          <p className="blh-kicker">Real profiles</p>
          <h2 id="blh-creators-title" className="blh-h2">See a BaddieLink in the wild.</h2>
          <p className="blh-sub">
            Members who turned on discovery. Every card opens the creator's own profile, links and products.
          </p>
        </header>

        {status === "loading" && (
          <div className="blh-state-skeletons" aria-hidden="true">
            <span className="blh-skeleton" />
            <span className="blh-skeleton" />
            <span className="blh-skeleton" />
          </div>
        )}

        {status === "error" && (
          <div className="blh-state" role="status">
            <User size={22} aria-hidden="true" />
            <h3>Profiles didn't load</h3>
            <p>This section reads live member profiles. Try again in a moment.</p>
            <button type="button" className="blh-btn blh-btn-ghost" onClick={retry}>Try again</button>
          </div>
        )}

        {status === "ready" && items.length > 0 && (
          <div className="blh-creators">
            {items.map((card) => <CreatorCard key={card.id} card={card} />)}
          </div>
        )}

        {status === "ready" && items.length === 0 && (
          <div className="blh-state">
            <User size={22} aria-hidden="true" />
            <h3>{paused ? "Discovery is paused right now" : "No profiles in discovery yet"}</h3>
            <p>
              {data?.note || "Members appear here once they create a BaddieLink and turn discovery on themselves. Nobody is added on their behalf."}
            </p>
            <Link to="/register" className="blh-btn blh-btn-primary">Create your BaddieLink</Link>
          </div>
        )}
      </div>
    </section>
  );
}