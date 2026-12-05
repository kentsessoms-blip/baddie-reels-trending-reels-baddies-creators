import React from "react";
import { Link } from "react-router-dom";
import { Play, UserPlus } from "lucide-react";

// The first screen's copy: what this is, the two ways in. The visual that sits
// beside it is the real featured reel (or brand artwork when the feed is empty).
export default function ReelsTvHomeHero({ signedIn }) {
  return (
    <div className="rtvh-hero-copy">
      <p className="rtvh-eyebrow">The home for women creators</p>
      <h1 className="rtvh-h1">
        Where all the <span>baddies</span> at?
      </h1>
      <p className="rtvh-h1-sub">Reels. Profiles. One tap.</p>
      <p className="rtvh-lead">
        BaddieReels connects women creators of every background through one BaddieLink profile: real
        reels, your links, your shop and your tap card, all behind one link, one scan, one tap.
      </p>
      <div className="rtvh-ctas">
        <Link to="/reels" className="rtvh-btn rtvh-btn-primary">
          <Play size={15} className="fill-current" aria-hidden="true" /> Watch Reels
        </Link>
        <Link to={signedIn ? "/dashboard" : "/register"} className="rtvh-btn rtvh-btn-ghost">
          <UserPlus size={15} aria-hidden="true" /> Create profile
        </Link>
      </div>
      <p className="rtvh-hero-note">Free to watch, no account needed.</p>
    </div>
  );
}