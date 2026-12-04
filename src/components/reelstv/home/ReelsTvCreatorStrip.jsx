import React from "react";
import { Link } from "react-router-dom";
import { BadgeCheck } from "lucide-react";
import { Image } from "@/components/ui/image";
import FollowButton from "@/components/FollowButton";
import VibesMessageButton from "@/components/vibes/feed/VibesMessageButton";

// Creator discovery cards. Follow and Message are the app's real controls, so
// the counts they show come from the server and nothing is invented.
export default function ReelsTvCreatorStrip({ creators, viewer, title = "Creators to follow", showAll = true }) {
  const headingId = `rtvh-creators-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  if (!creators.length) return null;

  return (
    <section aria-labelledby={headingId}>
      <div className="rtvh-head">
        <div>
          <h2 id={headingId} className="rtvh-head-title">{title}</h2>
          <p className="rtvh-head-sub">Real creators, real follow counts</p>
        </div>
        {showAll && <Link to="/reels-tv/places" className="rtvh-head-link">View all</Link>}
      </div>

      <div className="rtvh-creator-rail">
        {creators.map((creator) => {
          const profile = {
            id: creator.profile_id,
            created_by_id: creator.created_by_id,
            username: creator.username,
            display_name: creator.display_name,
            photo_url: creator.photo_url,
            verified: creator.verified,
          };
          const href = `/reels-tv/creator/${encodeURIComponent(creator.username || "")}`;
          const name = creator.display_name || `@${creator.username || "creator"}`;

          return (
            <article key={creator.profile_id} className="rtvh-creator">
              <Link to={href} className="rtvh-creator-photo" aria-label={`Open ${name}'s profile`}>
                {creator.photo_url ? (
                  <Image src={creator.photo_url} alt={name} className="rtvh-creator-img" fittingType="fill" />
                ) : (
                  <span className="rtvh-creator-initial" aria-hidden="true">{name.replace("@", "")[0]?.toUpperCase() || "B"}</span>
                )}
              </Link>
              <Link to={href} className="rtvh-creator-name">
                {name}
                {creator.verified && <BadgeCheck size={13} aria-label="Verified creator" />}
              </Link>
              {creator.username && <p className="rtvh-creator-handle">@{creator.username}</p>}
              <div className="rtvh-creator-actions">
                <FollowButton profile={profile} viewer={viewer} />
                {creator.created_by_id && (
                  <VibesMessageButton profile={profile} viewer={viewer} className="rtvh-creator-msg" />
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}