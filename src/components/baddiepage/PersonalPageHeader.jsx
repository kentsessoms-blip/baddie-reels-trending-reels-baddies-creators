import React from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, Menu, MoreHorizontal, ShoppingBag } from "lucide-react";
import { Image } from "@/components/ui/image";
import FollowButton from "@/components/FollowButton";
import VibesMessageButton from "@/components/vibes/feed/VibesMessageButton";
import BaddieBrand from "@/components/brand/BaddieBrand";
import { BaddieMenuTrigger } from "@/components/reelstv/shell/BaddieMenuContext";

// Public BaddiePage chrome. Every destination keeps the current creator in
// context: the compact link-in-bio and the page itself are the same member
// record, and Baddie Reels is the global feed the member's videos appear in.
export default function PersonalPageHeader({ profile, viewer, isOwner }) {
  const bioPath = `/${encodeURIComponent(profile.username)}`;
  return <>
    <header className="personal-page-nav max-[380px]:!flex-wrap">
      <BaddieBrand to="/baddiepages" suffix="Page" size="sm" />
      <nav aria-label="BaddiePage navigation">
        <Link to="/tap" aria-label="Shop BaddieTap" className="personal-page-shop"><ShoppingBag size={22} /></Link>
        <Link to={viewer ? "/dashboard" : "/register"} className="personal-page-join-button">{viewer ? "My Account" : <>Join<br />Free</>}</Link>
        <details className="personal-page-menu" onClick={(event) => { if (event.target.closest('a')) event.currentTarget.open = false; }}><summary aria-label="BaddiePage shortcuts"><Menu size={23} aria-hidden="true" /></summary><div><Link to={bioPath}>Link in Bio</Link><Link to="/vibes">Baddie Reels</Link><Link to="/baddiepages">All pages</Link><Link to={viewer ? "/dashboard" : "/login"}>{viewer ? "My account" : "Log in"}</Link></div></details>
        <BaddieMenuTrigger />
      </nav>
    </header>
    <div className="personal-page-cover">{profile.cover_url && <Image src={profile.cover_url} alt={`${profile.display_name} cover`} className="h-full w-full" />}<div /></div>
    <section className="personal-page-identity">
      <div className="personal-page-avatar">{profile.photo_url ? <Image src={profile.photo_url} alt={profile.display_name} className="h-full w-full" /> : (profile.display_name?.trim() || profile.username || 'B').split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase()}</div>
      <div className="personal-page-name"><h1>{profile.display_name}{profile.verified && <BadgeCheck size={22} />}</h1><p>@{profile.username}</p></div>
      <div className="personal-page-intro">{profile.occupation && <p>{profile.occupation}</p>}{profile.bio && <p>{profile.bio}</p>}</div>
      <div className="personal-page-follow"><FollowButton profile={profile} viewer={viewer} variant="identity" /><VibesMessageButton profile={profile} viewer={viewer} className="personal-page-button personal-page-message" /><details className="personal-page-menu personal-page-more"><summary aria-label="More profile options"><MoreHorizontal size={23} /></summary><div><Link to={bioPath}>Link in Bio</Link><a href="#page-share">Share this page</a>{isOwner && <Link to="/dashboard">Edit my page</Link>}</div></details></div>
    </section>
  </>;
}