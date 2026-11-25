import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Crown, Flame, MapPin, BadgeCheck, Sparkles } from "lucide-react";
import { Image } from "@/components/ui/image";
import ReelsTvReelCard from "@/components/reelstv/ReelsTvReelCard";
import ReelsTvCreatorCard from "@/components/reelstv/ReelsTvCreatorCard";

const SECTION_ICON = {
  trending: Flame,
  verified: BadgeCheck,
  near_you: MapPin,
  rising: Sparkles,
  baddie_of_week: Crown,
};

function BaddieOfWeek({ creator }) {
  const name = creator.display_name || `@${creator.username}`;
  return (
    <Link to={`/${encodeURIComponent(creator.username)}`} className="rtv-feature">
      <span className="rtv-feature-avatar">
        {creator.photo_url
          ? <Image src={creator.photo_url} alt="" fittingType="fill" />
          : (name[0] || "B").toUpperCase()}
      </span>
      <span>
        <span className="rtv-feature-name">
          {name}
          {creator.verified && <BadgeCheck size={15} aria-label="Verified creator" />}
        </span>
        <p className="rtv-feature-stats">
          {creator.week_plays > 0
            ? `${new Intl.NumberFormat("en").format(creator.week_plays)} plays this week`
            : `${new Intl.NumberFormat("en").format(creator.view_count || 0)} total plays`}
          {creator.location ? ` · ${creator.location}` : ""}
        </p>
        <span className="rtv-feature-cta">
          View profile <ArrowRight size={13} aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}

export default function ReelsTvSection({ section }) {
  const Icon = SECTION_ICON[section.key];

  return (
    <section className="rtv-section" aria-labelledby={`rtv-${section.key}`}>
      <div className="rtv-section-head">
        <div>
          <h2 className="rtv-section-title" id={`rtv-${section.key}`}>
            {Icon && <Icon size={17} aria-hidden="true" />}
            {section.title}
          </h2>
          {section.subtitle && <p className="rtv-section-sub">{section.subtitle}</p>}
        </div>
        {section.kind === "reels" && section.href && (
          <Link to={section.href} className="rtv-section-link">
            View all <ArrowRight size={12} aria-hidden="true" />
          </Link>
        )}
      </div>

      {section.kind === "reels" && (
        <div className="rtv-grid">
          {section.items.map((reel) => <ReelsTvReelCard key={reel.id} reel={reel} />)}
        </div>
      )}

      {section.kind === "creators" && section.items.length > 0 && (
        <div className="rtv-grid-creators">
          {section.items.map((creator) => (
            <ReelsTvCreatorCard key={creator.profile_id || creator.username} creator={creator} gold={section.tone === "gold"} />
          ))}
        </div>
      )}

      {section.kind === "creators" && section.items.length === 0 && (
        <div className="rtv-empty">
          <p className="rtv-empty-title"><MapPin size={14} aria-hidden="true" /> {section.empty_note}</p>
          {section.needs_location && (
            <Link to="/reels-tv/places" className="rtv-empty-cta">Browse by place</Link>
          )}
        </div>
      )}

      {section.kind === "feature" && <BaddieOfWeek creator={section.items[0]} />}
    </section>
  );
}