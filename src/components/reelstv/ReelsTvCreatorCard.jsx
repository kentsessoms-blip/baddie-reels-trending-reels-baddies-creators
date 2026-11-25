import React from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, Sparkles } from "lucide-react";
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

export default function ReelsTvCreatorCard({ creator, gold = false }) {
  if (!creator?.username) return null;
  const name = creator.display_name || `@${creator.username}`;
  const followers = Number(creator.followers || 0);

  return (
    <Link to={`/${encodeURIComponent(creator.username)}`} className={gold ? "rtv-creator rtv-creator-gold" : "rtv-creator"}>
      <span className="rtv-creator-avatar">
        {creator.photo_url
          ? <Image src={creator.photo_url} alt="" fittingType="fill" />
          : initials(creator.display_name, creator.username)}
      </span>
      <span className="rtv-creator-name">
        {name}
        {creator.verified && <BadgeCheck size={13} aria-label="Verified creator" />}
      </span>
      <span className="rtv-creator-handle">@{creator.username}</span>
      {creator.location && <span className="rtv-creator-handle">{creator.location}</span>}
      {followers > 0 && (
        <span className="rtv-creator-meta">
          {new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(followers)} followers
        </span>
      )}
      {gold && (
        <span className="rtv-creator-pick">
          <Sparkles size={9} aria-hidden="true" /> Team pick
        </span>
      )}
    </Link>
  );
}