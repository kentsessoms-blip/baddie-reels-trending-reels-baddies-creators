import React from "react";
import { Link } from "react-router-dom";
import VibesPostTile from "@/components/vibes/feed/VibesPostTile";

export default function VibesDiscoveryCard({ vibe, user, onWatch }) {
  const creator = vibe.creator || {};
  return <article className="vd-card">
    <VibesPostTile vibe={vibe} user={user} onWatch={onWatch} />
    <div className="vd-card-copy">
      <h2>{vibe.title || "Baddie Reel"}</h2>
      {creator.username && <Link className="vd-creator" to={`/${encodeURIComponent(creator.username)}`}>
        {creator.display_name || `@${creator.username}`}
        {creator.display_name && <span>@{creator.username}</span>}
      </Link>}
    </div>
  </article>;
}