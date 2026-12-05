import React from "react";
import { Link } from "react-router-dom";
import { Play, UserPlus } from "lucide-react";

// The first screen: one line of what this is, one supporting sentence, two ways
// in. The longer explanation lives further down the page in the About block.
export default function ReelsTvHomeHero({ signedIn }) {
  return (
    <section className="rtvh-intro" aria-labelledby="rtvh-intro-title">
      <p className="rtvh-eyebrow">BaddieReels.tv</p>
      <h1 id="rtvh-intro-title" className="rtvh-h1">
        Where all the <span>baddies</span> at.
      </h1>
      <p className="rtvh-lead">
        Short vertical reels from women creators of every background. Free to watch, no account needed.
      </p>
      <div className="rtvh-ctas">
        <Link to="/reels" className="rtvh-btn rtvh-btn-primary">
          <Play size={15} className="fill-current" aria-hidden="true" /> Watch Reels
        </Link>
        <Link to={signedIn ? "/dashboard" : "/register"} className="rtvh-btn rtvh-btn-ghost">
          <UserPlus size={15} aria-hidden="true" /> Become a Creator
        </Link>
      </div>
    </section>
  );
}