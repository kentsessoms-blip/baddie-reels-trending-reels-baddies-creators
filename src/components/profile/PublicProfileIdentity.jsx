import React from "react";
import { Image } from "@/components/ui/image";
import FollowButton from "@/components/FollowButton";
import VibesMessageButton from "@/components/vibes/feed/VibesMessageButton";
import "./public-profile-identity.css";

export default function PublicProfileIdentity({ profile, viewer }) {
  const initial = (profile.display_name?.trim() || profile.username || 'B').split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();
  return <section className="public-profile-identity">
    <div className="public-profile-identity-avatar" style={profile.photo_url ? undefined : { background: 'hsl(var(--bl-pink))', color: 'hsl(var(--bl-ink))' }} aria-label={profile.display_name || profile.username}>
      {profile.photo_url ? <Image src={profile.photo_url} alt={profile.display_name || profile.username || "Profile photo"} className="h-full w-full object-cover" /> : initial}
    </div>
    <h1 className="public-profile-identity-name">{profile.display_name || profile.username}</h1>
    <div className="public-profile-identity-underline" aria-hidden="true" />
    <p className="public-profile-identity-handle">@{profile.username}</p>
    <FollowButton profile={profile} viewer={viewer} variant="identity" />
    <VibesMessageButton profile={profile} viewer={viewer} className="profile-identity-message-button" />
  </section>;
}