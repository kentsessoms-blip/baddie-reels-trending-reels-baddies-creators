import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Play } from "lucide-react";

export default function ReelsTvHomeHero({ signedIn }) {
  return (
    <div className="rtvh-hero-text">
      <p className="rtvh-eyebrow">The home for women creators</p>
      <h1 className="rtvh-h1">
        <span className="rtvh-h1-line">Where all the</span>
        <span className="rtvh-h1-line rtvh-h1-accent">baddies at?</span>
      </h1>
      <p className="rtvh-h1-sub">Watch. Create. Get discovered.</p>
      <p className="rtvh-lead">
        Discover beauty, fashion, lifestyle and culture from women creators worldwide.
        Build your brand with reels, your own profile, links and shop.
      </p>
      <div className="rtvh-ctas">
        <Link to="/reels" className="rtvh-btn rtvh-btn-primary">
          <Play size={17} className="fill-current" aria-hidden="true" /> Watch reels
        </Link>
        <Link to={signedIn ? "/dashboard" : "/register"} className="rtvh-btn rtvh-btn-ghost">
          {signedIn ? "Creator dashboard" : "Become a creator"} <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <p className="rtvh-hero-note">Free to watch. No account needed.</p>
    </div>
  );
}
