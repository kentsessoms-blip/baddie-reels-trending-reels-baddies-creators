import React, { useState } from "react";
import { BadgeCheck, Heart } from "lucide-react";
import { Image } from "@/components/ui/image";
import FollowButton from "@/components/FollowButton";
import CreatorTipSheet from "@/components/reelstv/creator/CreatorTipSheet";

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

// The identity block of a BaddieReels creator page: cover, portrait, name,
// handle, craft and place, the real follow control, then the bio. Everything
// shown here arrives from the public profile projection — nothing is invented.
export default function ReelsTvCreatorHeader({ profile, viewer }) {
  const [tipOpen, setTipOpen] = useState(false);
  const name = profile.display_name || `@${profile.username}`;
  const tint = profile.theme_color || "#ff1493";
  const meta = [profile.occupation, profile.location].filter(Boolean).join(" · ");
  // A creator never tips themselves, so the tip jar stays off their own view.
  const isOwner = !!viewer?.id && viewer.id === profile.created_by_id;

  return (
    <section className="rtv-creator-head">
      <div
        className="rtv-creator-cover"
        style={profile.cover_url ? undefined : { background: `radial-gradient(120% 100% at 18% 0%, ${tint}55, #121214 72%)` }}
      >
        {profile.cover_url && (
          <Image src={profile.cover_url} alt="" className="rtv-creator-cover-img" fittingType="fill" focalPointY={0.4} />
        )}
      </div>

      <div className="rtv-creator-identity">
        <span className="rtv-creator-avatar" style={{ borderColor: tint }}>
          {profile.photo_url ? (
            <Image src={profile.photo_url} alt={name} className="rtv-creator-avatar-img" fittingType="fill" focalPointY={0.35} />
          ) : (
            initials(profile.display_name, profile.username)
          )}
        </span>
        <div className="rtv-creator-who">
          <h1 className="rtv-creator-name">
            {name}
            {profile.verified && <BadgeCheck size={17} aria-label="Verified creator" />}
          </h1>
          <p className="rtv-creator-handle">@{profile.username}</p>
          {meta && <p className="rtv-creator-meta">{meta}</p>}
          <div className="rtv-creator-follow">
            <FollowButton profile={profile} viewer={viewer} />
            {!isOwner && (
              <button type="button" className="rtv-tip-btn" onClick={() => setTipOpen(true)}>
                <Heart size={14} aria-hidden="true" /> Tip
              </button>
            )}
          </div>
        </div>
      </div>

      {profile.bio && <p className="rtv-creator-bio">{profile.bio}</p>}

      <CreatorTipSheet
        open={tipOpen}
        onClose={() => setTipOpen(false)}
        username={profile.username}
        displayName={profile.display_name}
        signedIn={!!viewer}
      />
    </section>
  );
}