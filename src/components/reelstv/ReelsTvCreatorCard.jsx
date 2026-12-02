import React from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, Crown } from "lucide-react";
import { Image } from "@/components/ui/image";

function initials(name, username) {
  const source = String(name || username || "").trim();
  if (!source) return "B";
  return source
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

// A square portrait card. `gold` is the editorial treatment the Featured
// Baddies row uses; nothing else on the page wears gold.
export default function ReelsTvCreatorCard({ creator, gold = false }) {
  if (!creator?.username) return null;
  const name = creator.display_name || `@${creator.username}`;
  const followers = Number(creator.followers || 0);

  return (
    <Link
      to={`/reels-tv/creator/${encodeURIComponent(creator.username)}`}
      className={gold ? "rtv-baddie rtv-baddie-gold" : "rtv-baddie"}
    >
      <div className="rtv-baddie-photo">
        {creator.photo_url ? (
          <Image src={creator.photo_url} alt="" fittingType="fill" focalPointY={0.35} />
        ) : (
          <span className="rtv-baddie-initials">{initials(creator.display_name, creator.username)}</span>
        )}
      </div>
      <span className="rtv-baddie-shade" aria-hidden="true" />
      {gold && (
        <span className="rtv-baddie-crown" aria-hidden="true">
          <Crown size={13} />
        </span>
      )}
      <span className="rtv-baddie-meta">
        <span className="rtv-baddie-name">
          {name}
          {creator.verified && <BadgeCheck size={13} aria-label="Verified creator" />}
        </span>
        <span className="rtv-baddie-handle">
          @{creator.username}
          {followers > 0 ? ` · ${new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(followers)} followers` : ""}
        </span>
      </span>
    </Link>
  );
}