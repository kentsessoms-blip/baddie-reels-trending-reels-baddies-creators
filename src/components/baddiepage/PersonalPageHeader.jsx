import React from "react";
import { Link } from "react-router-dom";
import { BadgeCheck } from "lucide-react";
import { Image } from "@/components/ui/image";
import FollowButton from "@/components/FollowButton";
import VibesMessageButton from "@/components/vibes/feed/VibesMessageButton";

// Public BaddiePage chrome. Every destination keeps the current creator in
// context: the compact link-in-bio and the page itself are the same member
// record, and BaddieVibes is the global feed the member's videos appear in.
export default function PersonalPageHeader({ profile, viewer, isOwner }) {
  const bioPath = `/${encodeURIComponent(profile.username)}`;
  return <>
    <header className="personal-page-nav"><Link to="/baddiepages" className="personal-page-brand">Baddie<span>Page</span></Link><nav aria-label="BaddiePage navigation"><Link to={bioPath}>Link in Bio</Link><Link to="/vibes">BaddieVibes</Link><Link to="/baddiepages">All pages</Link><Link to={viewer ? "/dashboard" : "/login"}>{viewer ? "My account" : "Log in"}</Link></nav></header>
    <div className="personal-page-cover">{profile.cover_url && <Image src={profile.cover_url} alt={`${profile.display_name} cover`} className="h-full w-full" />}<div /></div>
    <section className="personal-page-identity">
      <div className="personal-page-avatar">{profile.photo_url ? <Image src={profile.photo_url} alt={profile.display_name} className="h-full w-full" /> : (profile.display_name || profile.username).charAt(0)}</div>
      <div className="personal-page-name"><h1>{profile.display_name}{profile.verified && <BadgeCheck size={22} />}</h1><p>@{profile.username}</p>{profile.occupation && <p>{profile.occupation}</p>}</div>
      <div className="personal-page-follow"><FollowButton profile={profile} viewer={viewer} /><VibesMessageButton profile={profile} viewer={viewer} className="personal-page-button" />{isOwner && <Link className="personal-page-button" to="/dashboard">Edit my page</Link>}</div>
    </section>
  </>;
}